"""编译本地练习、分别测试，通过回环地址让游戏调用 C。只运行自己信任的代码。"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import secrets
import runpy
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import webbrowser
import zlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
HTML = ROOT/'game'/'classroom.html'
HTML_CHUNKS = ROOT/'game'/'classroom.chunks.json'
OPENING_MOVIE = 'student-opening.mp4'
XUE_PORTRAITS = ('xue-front.webp', 'xue-smile.webp', 'xue-praise.webp')
EXE = '.exe' if os.name == 'nt' else ''
# 从上到下按层存储符文，-1 是空位。镜面与 C 指针树共用这一份数据。
MIRROR = [0,1,1,2,3,3,2,4,-1,-1,5,5,-1,-1,4]


def page_blocks(files, normalize):
    """校验和传输使用相同的字节流。分卷在 Git 检出时各自转换换行。"""
    for file in files:
        if normalize:
            yield file.read_bytes().replace(b'\r\n', b'\n')
        else:
            with file.open('rb') as stream:
                while block := stream.read(1024*1024):
                    yield block


def classroom_files():
    """返回页面文件、传输长度和是否需要还原旧版 Git 克隆的换行。"""
    required = ('editor.js', 'editor.css', 'explanations.json', 'opening.js', 'dreamYouth.png', 'dreamSteps.png', 'lotGirls.png', *XUE_PORTRAITS)
    missing = [name for name in required if not (HTML.parent/name).is_file()]
    if missing:
        raise SystemExit('游戏页面资源缺失，请从完整仓库或学生包恢复 game/'+'、game/'.join(missing)+'。')
    if not HTML_CHUNKS.is_file() and HTML.is_file():
        return [HTML], HTML.stat().st_size, False
    try:
        manifest = json.loads(HTML_CHUNKS.read_text(encoding='utf-8'))
        names = manifest['files']
        parts = [name for name in names if name not in ('inn_dream.js', 'practicum.js', 'lot_draw.js', 'classroom.part00b')]
        if (not parts or parts != [f'classroom.part{i:02d}' for i in range(len(parts))]
                or names not in (parts, parts[:1]+['inn_dream.js','practicum.js','lot_draw.js','classroom.part00b']+parts[1:])):
            raise ValueError
        files = [HTML.parent/name for name in names]
        # 旧仓库拉取 .gitattributes 后，工作区中已有的 CRLF 分卷可能不会重写。
        normalize = sum(file.stat().st_size for file in files) > manifest['size']
        digest = hashlib.sha256()
        size = 0
        for block in page_blocks(files, normalize):
            digest.update(block)
            size += len(block)
        if size != manifest['size'] or digest.hexdigest() != manifest['sha256']:
            raise ValueError
        return files, size, normalize
    except (OSError, KeyError, TypeError, ValueError, json.JSONDecodeError):
        raise SystemExit('游戏页面分卷缺失或损坏。请从完整的仓库或学生包恢复 game 目录中的清单、课堂脚本和所有分卷。')


LOT_COUNT = 6
EXERCISES = {
    '01': ('linked_list', '封面选章'), '02': ('linked_list', '初得宝物'),
    '03': ('linked_list', '行囊用药'), '04': ('tree', '镜纹解封'),
    '05': ('queue', '如影随形'),
    '06': ('stack', '客栈十二级'), '07': ('stack', '山路四十级'),
    '08': ('sort', '听天由命'),
}
OPERATIONS = {'cover':'01', 'chest':'02', 'consume':'03', 'mirror':'04', 'trail':'05',
              'stairs':'06','stairs_fast':'07','shuffle':'08'}
MAX_SOURCE = 256 * 1024


class SourceConflict(Exception):
    """磁盘文件已变化，保留网页草稿并由学生选择如何继续。"""

    def __init__(self, document):
        self.document = document


class SourceBusy(Exception):
    pass


def test_result(check, index):
    # 各组按顺序运行，后续组依赖前面构造的状态。只统计已完整通过的组。
    with tempfile.TemporaryFile() as log:
        try:
            rc = subprocess.run([str(check), index], cwd=ROOT, timeout=3,
                                stdout=log, stderr=subprocess.STDOUT).returncode
        except subprocess.TimeoutExpired:
            rc = None
        log.seek(0)
        text = log.read(16384).decode('utf-8', 'replace')
    print(text, flush=True)
    groups = re.findall(r'(?m)^  (\d+)/(\d+) ([^\r\n]+)', text)
    if not groups:
        return dict(state='error', detail='未读到测试结果，请检查启动窗口。')
    current, total, label = groups[-1]
    current, total = int(current), int(total)
    if rc == 0 and current == total and '通过 1 / 1' in text:
        return dict(state='passed', passed=total, total=total)
    state = 'timeout' if rc is None or 'TLE 超时' in text else 'failed' if rc == 1 else 'crash'
    detail = next((line.strip() for line in text.splitlines()
                   if '行未通过' in line or '期望' in line or line.startswith(('TLE ', '方法不符', '计时器'))), '')
    if rc is None:
        detail = '测试进程超过 3 秒，已终止。请检查重复计算或未结束的循环和递归。'
    return dict(state=state, passed=current-1, total=total,
                group=label.strip(), detail=detail[:400])


class Classroom:
    def __init__(self, folder, compiler_flags):
        cc = os.environ.get('CC') or shutil.which('cc') or shutil.which('gcc') or shutil.which('clang')
        if not cc:
            raise SystemExit('找不到 C 编译器。')
        self.base = [cc, *compiler_flags, '-std=c11', '-O0']
        self.folder = folder
        self.flags = dict.fromkeys(EXERCISES, False)
        self.build_lock = threading.Lock()
        self.game_lock = threading.Lock()

    def source_path(self, index):
        if not isinstance(index, str) or index not in EXERCISES:
            raise ValueError
        module = EXERCISES[index][0]
        path = ROOT / module / (module+'.c')
        if path.is_symlink() or path.resolve().parent != (ROOT/module).resolve():
            raise ValueError
        return path

    def document(self, index):
        path = self.source_path(index)
        raw = path.read_bytes()
        if len(raw) > MAX_SOURCE:
            raise ValueError
        return dict(exercise=index, path=path.relative_to(ROOT).as_posix(),
                    absolutePath=str(path), content=raw.decode('utf-8').replace('\r\n', '\n').replace('\r', '\n'),
                    revision=hashlib.sha256(raw).hexdigest(),
                    header=path.with_suffix('.h').read_text(encoding='utf-8'),
                    hasBackup=(ROOT/'.editor-backups'/path.parent.name/'original.c').is_file())

    def read_source(self, data):
        if not isinstance(data, dict) or set(data) != {'exercise'}:
            raise ValueError
        return self.document(data['exercise'])

    def save_source(self, data, restore=False):
        expected = {'exercise', 'revision'} if restore else {'exercise', 'revision', 'content'}
        if not isinstance(data, dict) or set(data) != expected:
            raise ValueError
        if not isinstance(data['revision'], str) or len(data['revision']) != 64:
            raise ValueError
        if not restore and (not isinstance(data['content'], str) or
                            len(data['content'].encode('utf-8')) > MAX_SOURCE or '\0' in data['content']):
            raise ValueError
        if not self.build_lock.acquire(blocking=False):
            raise SourceBusy
        try:
            current = self.document(data['exercise'])
            if current['revision'] != data['revision']:
                raise SourceConflict(current)
            path = self.source_path(data['exercise'])
            backup = ROOT/'.editor-backups'/path.parent.name
            if restore:
                raw = (backup/'original.c').read_bytes()
            else:
                raw = data['content'].encode('utf-8')
            if hashlib.sha256(raw).hexdigest() == current['revision']:
                return current
            backup.mkdir(parents=True, exist_ok=True)
            original = backup/'original.c'
            if not original.exists():
                original.write_bytes(path.read_bytes())
            if restore:
                # 恢复前再保存当前作业，避免误操作丢失代码。
                (backup/('before-restore-'+str(time.time_ns())+'.c')).write_bytes(path.read_bytes())
            temporary = None
            try:
                with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.editor-', delete=False) as stream:
                    temporary = Path(stream.name)
                    stream.write(raw)
                    stream.flush()
                    os.fsync(stream.fileno())
                temporary.chmod(path.stat().st_mode & 0o777)
                os.replace(temporary, path)
            finally:
                if temporary is not None and temporary.exists():
                    temporary.unlink()
            return self.document(data['exercise'])
        finally:
            self.build_lock.release()

    def binary(self, index):
        return self.folder/('play_'+index+EXE)

    def build(self, indices):
        module = EXERCISES[indices[0]][0]
        src = f'{module}/{module}.c'
        # 编译和链接使用相对路径，兼容 Windows 中文目录。测试与游戏共用同一个目标文件。
        def path(file):
            return str(file.relative_to(ROOT)) if ROOT in file.parents else str(file)

        def compile_c(*args):
            subprocess.run(self.base+list(args), cwd=ROOT, timeout=45, check=True,
                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT)

        try:
            with tempfile.TemporaryDirectory(dir=self.folder) as tmp:
                obj = path(Path(tmp)/'student.o')
                check = Path(tmp)/('check'+EXE)
                bridge = Path(tmp)/('bridge'+EXE)
                trace = ['-DSTAIR_TRACE'] if module == 'stack' else []
                compile_c(*(['-finstrument-functions'] if trace else []), '-c',src,'-o',obj)
                compile_c(*trace,'-DONLY='+module,'check.c',obj,f'{module}/test_{module}.c','-lm','-o',path(check))
                subprocess.run([str(check),'--probe'],cwd=ROOT,timeout=20,check=True)
                results = {}
                for index in indices:
                    print('\n练习',index,EXERCISES[index][1],src,flush=True)
                    results[index] = test_result(check, index)
                passed = [i for i in indices if results[i]['state']=='passed']
                if passed:
                    compile_c(*trace,'-DGAME_'+module,'-Ilinked_list','-Itree','-Iqueue',obj,
                              'game/native/bridge.c','-lm','-o',path(bridge))
                    subprocess.run([str(bridge),'--probe'],cwd=ROOT,timeout=20,check=True)
                    # 每题独立更新。其他题继续使用各自通过测试时的版本。
                    with self.game_lock:
                        for index in passed:
                            staged = Path(tmp)/('play_'+index+EXE)
                            shutil.copy2(bridge, staged)
                            os.replace(staged, self.binary(index))
                            self.flags[index] = True
                return results
        except subprocess.CalledProcessError as exc:
            output = (exc.stdout or b'').decode('utf-8', 'replace').strip()
            print(output or str(exc),flush=True)
            line = next((s for s in output.splitlines() if 'error:' in s),None)
            error = dict(state='compile',detail=(line or output or str(exc))[:500],
                         diagnostics=output[-16000:])
        except subprocess.TimeoutExpired:
            error = dict(state='error',detail='编译或启动超时，请检查启动窗口。')
        except OSError as exc:
            error = dict(state='error',detail='无法运行程序，请检查文件和目录权限。')
            print(exc,flush=True)
        return dict.fromkeys(indices,error)

    def check(self, data):
        index = data.get('exercise') if isinstance(data,dict) else None
        if (not isinstance(index,str) or index not in EXERCISES
                or set(data) not in ({'exercise'}, {'exercise', 'revision'})):
            raise ValueError
        if not self.build_lock.acquire(blocking=False):
            return dict(state='error',detail='另一个页面正在编译，请稍后再试。')
        try:
            if 'revision' in data and data['revision'] != self.document(index)['revision']:
                raise SourceConflict(self.document(index))
            result = self.build([index])[index]
            return dict(result, active=self.flags[index])
        finally:
            self.build_lock.release()

    def play(self, data):
        if not isinstance(data,dict) or not isinstance(data.get('op'),str) or data['op'] not in OPERATIONS:
            raise ValueError
        with self.game_lock:
            return execute(self.binary(OPERATIONS[data['op']]), self.flags, data)


def rows(pack):
    return [[k,pack.count(k)] for k in dict.fromkeys(pack)]


def shuffle_replay(order):
    """六支签编号互异。按从右向左固定位置的规则，最终排列唯一确定每轮交换。"""
    sticks = list(range(LOT_COUNT))
    if (not isinstance(order, list) or len(order) != LOT_COUNT
            or any(type(v) is not int for v in order) or sorted(order) != sticks):
        raise ValueError
    frames, picks = [sticks.copy()], []
    for end in range(LOT_COUNT - 1, 0, -1):
        pick = sticks.index(order[end], 0, end + 1)
        sticks[end], sticks[pick] = sticks[pick], sticks[end]
        picks.append(pick)
        frames.append(sticks.copy())
    return dict(frames=frames, picks=picks)


def execute(bridge, flags, data):
    if not isinstance(data,dict):
        raise ValueError
    if data.get('op') == 'shuffle' and flags.get('08'):
        if set(data) != {'op'}:
            raise ValueError
        # 只传一个种子，避免同一秒内启动多个 C 进程时重复使用相同的时间戳。
        args = ['shuffle', str(secrets.randbits(32))]
    elif data.get('op') in ('stairs','stairs_fast'):
        op = data['op']
        if set(data) != {'op'} or not flags.get(OPERATIONS[op]):
            raise ValueError
        args = [op]
        expected = {'ways':233 if op == 'stairs' else 165580141}
    elif data.get('op') == 'trail' and flags.get('05'):
        front,keep = data['front'],data['keep']
        points,added = data['points'],data['added']
        if any(type(k)!=int or not 0<=k<64 for k in (front,keep)):
            raise ValueError
        if not isinstance(points,list) or not isinstance(added,list) or len(points)+len(added)>64:
            raise ValueError
        path = points+added
        if any(not isinstance(p,list) or len(p)!=2 or
               any(type(v)!=int or not 0<=v<=limit for v,limit in zip(p,(1280,720))) for p in path):
            raise ValueError
        cut = max(0,len(path)-keep)
        args = ['trail',str(front),str(len(points)),str(keep),*(str(v) for p in path for v in p)]
        expected = dict(front=(front+cut)%64,rear=(front+len(path))%64,
                        taken=path[:cut],points=path[cut:])
    elif data.get('op') == 'mirror' and flags['04']:
        args = ['mirror',*map(str,MIRROR)]
        expected = {'symmetric':True,'marks':MIRROR}
    elif data.get('op') == 'cover' and flags['01']:
        cur, delta = data['current'],data['delta']
        if type(cur)!=int or not 0<=cur<4 or type(delta)!=int or delta not in (-1,1):
            raise ValueError
        args = ['cover',str(cur),str(delta)]
        expected = {'selected':(cur+delta)%4,'links':[[3,1],[0,2],[1,3],[2,0]]}
    elif data.get('op') in ('chest', 'consume'):
        consume = data['op']=='consume'
        if not flags['03' if consume else '02']:
            raise ValueError
        item,pack = data['item'],data['pack']
        if type(item)!=int or item not in range(1,5) or not isinstance(pack,list) or len(pack)>64:
            raise ValueError
        if any(type(k)!=int or not 0<=k<5 for k in pack):
            raise ValueError
        if consume and (item!=4 or item not in pack):
            raise ValueError
        args = [data['op'],str(item),*map(str,pack)]
        before = rows(pack)
        after = ([[k,n-(k==item)] for k,n in before if k!=item or n>1]
                 if consume else rows(pack+[item]))
        expected = {'before':before,'after':after}
    else:
        raise ValueError
    result = subprocess.run([str(bridge),*args],cwd=ROOT,timeout=2,check=True,stdout=subprocess.PIPE)
    actual = json.loads(result.stdout)
    if data['op'] == 'shuffle':
        return shuffle_replay(actual)
    if actual!=expected:
        raise ValueError
    return actual


def media_range(header, size):
    """解析本地 MP4 的单段字节范围，支持从末尾取数。"""
    if size <= 0:
        raise ValueError
    if header is None:
        return 0, size-1
    match = re.fullmatch(r'bytes=(\d*)-(\d*)', header)
    if not match or not any(match.groups()):
        raise ValueError
    first, last = match.groups()
    if first:
        start = int(first)
        end = min(int(last), size-1) if last else size-1
    else:
        suffix = int(last)
        if suffix <= 0:
            raise ValueError
        start, end = max(0, size-suffix), size-1
    if not 0 <= start <= end < size:
        raise ValueError
    return start, end


def serve(course, headless):
    runpy.run_path(str(ROOT / 'runtime' / 'assets.py'))['prepare_movie']()
    flags = course.flags
    classroom_parts, classroom_size, normalize = classroom_files()
    explanations = json.loads((HTML.parent/'explanations.json').read_text(encoding='utf-8'))
    # 同一解压目录复用端口，保持浏览器存档。重新运行脚本后旧进程退出。
    port = 18000 + zlib.crc32(str(ROOT).encode())%20000
    origin = 'http://127.0.0.1:'+str(port)
    token = secrets.token_hex(16)
    prefix = '/'+token+'/'
    marker = ROOT/'.game-session'
    marker.write_text(token,encoding='ascii')

    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass

        def reply(self, kind, payload, status=200):
            self.send_response(status)
            self.send_header('Content-Type',kind if kind=='image/png' else kind+'; charset=utf-8')
            self.send_header('Cache-Control','no-store')
            self.send_header('Referrer-Policy','no-referrer')
            self.send_header('X-Frame-Options','DENY')
            self.send_header('Content-Length',str(classroom_size if payload is None else len(payload)))
            self.end_headers()
            if payload is None:
                for block in page_blocks(classroom_parts, normalize):
                    self.wfile.write(block)
            else:
                self.wfile.write(payload)

        def reply_movie(self, head=False):
            path = ROOT/'game'/OPENING_MOVIE
            try:
                stream = path.open('rb')
            except OSError:
                return self.send_error(404)
            with stream:
                size = os.fstat(stream.fileno()).st_size
                header = self.headers.get('Range')
                try:
                    start, end = media_range(header, size)
                except ValueError:
                    self.send_response(416)
                    self.send_header('Content-Range',f'bytes */{size}')
                    self.send_header('Content-Length','0')
                    return self.end_headers()
                self.send_response(206 if header is not None else 200)
                self.send_header('Content-Type','video/mp4')
                self.send_header('Content-Length',str(end-start+1))
                self.send_header('Accept-Ranges','bytes')
                self.send_header('Cache-Control','no-store')
                self.send_header('Referrer-Policy','no-referrer')
                self.send_header('X-Frame-Options','DENY')
                if header is not None:
                    self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
                self.end_headers()
                if head:
                    return
                stream.seek(start)
                remaining = end-start+1
                try:
                    while remaining:
                        block = stream.read(min(1024*1024,remaining))
                        if not block:
                            break
                        self.wfile.write(block)
                        remaining -= len(block)
                except (BrokenPipeError, ConnectionResetError):
                    pass  # 学生跳过动画时，浏览器会取消尚未读完的请求。

        def do_HEAD(self):
            if self.headers.get('Host')!='127.0.0.1:'+str(port):
                return self.send_error(403)
            if self.path==prefix+OPENING_MOVIE:
                return self.reply_movie(head=True)
            self.send_error(404)

        def do_GET(self):
            if self.headers.get('Host')!='127.0.0.1:'+str(port):
                return self.send_error(403)
            if self.path==prefix:
                self.reply('text/html',None)
            elif self.path==prefix+'status.js':
                movie = OPENING_MOVIE if (ROOT/'game'/OPENING_MOVIE).is_file() else None
                self.reply('text/javascript',('window.courseFlags='+json.dumps(flags)+
                          ';window.courseMirror='+json.dumps(MIRROR)+
                          ';window.courseOpeningMovie='+json.dumps(movie)+';').encode())
            elif self.path==prefix+OPENING_MOVIE:
                self.reply_movie()
            elif self.path in (prefix+'dreamYouth.png', prefix+'dreamSteps.png', prefix+'lotGirls.png'):
                self.reply('image/png', (ROOT/'game'/self.path.removeprefix(prefix)).read_bytes())
            elif self.path.removeprefix(prefix) in XUE_PORTRAITS and self.path.startswith(prefix):
                self.reply('image/webp', (ROOT/'game'/self.path.removeprefix(prefix)).read_bytes())
            elif self.path in (prefix+'editor.js', prefix+'editor.css', prefix+'opening.js'):
                name = self.path.removeprefix(prefix)
                self.reply('text/javascript' if name.endswith('.js') else 'text/css',
                           (ROOT/'game'/name).read_bytes())
            else:
                self.send_error(404)

        def do_POST(self):
            if (self.path not in tuple(prefix+p for p in ('run','check','source','save','restore')) or self.headers.get('Origin')!=origin
                    or self.headers.get('Host')!='127.0.0.1:'+str(port)
                    or self.headers.get('Content-Type')!='application/json'):
                return self.send_error(403)
            try:
                n = int(self.headers.get('Content-Length','0'))
                limit = MAX_SOURCE*6 + 4096 if self.path==prefix+'save' else 2048
                if not 0<n<=limit:
                    raise ValueError
                data = json.loads(self.rfile.read(n))
                action = self.path.removeprefix(prefix)
                if action == 'source':
                    output = course.read_source(data)
                    output['explanation'] = explanations.get(output['exercise'])
                elif action in ('save','restore'):
                    output = course.save_source(data, restore=action=='restore')
                else:
                    output = course.check(data) if action=='check' else course.play(data)
            except SourceConflict as conflict:
                return self.reply('application/json', json.dumps(dict(
                    state='conflict', detail='本地文件已被其他页面或编辑器修改，请先处理版本冲突。',
                    document=conflict.document)).encode(), 409)
            except SourceBusy:
                return self.reply('application/json', json.dumps(dict(
                    state='busy', detail='正在编译或保存，请稍后重试。')).encode(), 423)
            except (ValueError,KeyError,TypeError,OSError,subprocess.SubprocessError):
                return self.send_error(422)
            self.reply('application/json',json.dumps(output).encode())

    for retry in range(30):
        try:
            server = ThreadingHTTPServer(('127.0.0.1',port),Handler)
            break
        except OSError:
            if retry==29:
                raise
            time.sleep(.1)
    with server:
        server.timeout=.3
        if not all(flags.values()):
            print('未通过的练习可以在游戏中按 K 查看要求。')
        print('\n游戏已启动。请保留此窗口，结束时按 Ctrl+C。\n'+origin+prefix,flush=True)
        if not headless:
            webbrowser.open(origin+prefix)
        try:
            while marker.read_text(encoding='ascii')==token:
                server.handle_request()
        finally:
            if marker.exists() and marker.read_text(encoding='ascii')==token:
                marker.unlink()


def main(compiler_flags=()):
    parser=argparse.ArgumentParser()
    parser.add_argument('--test',action='store_true')
    parser.add_argument('--no-browser',action='store_true')
    args=parser.parse_args()
    with tempfile.TemporaryDirectory() as folder:
        course = Classroom(Path(folder),compiler_flags)
        print('正在编译链表、二叉树、队列、楼梯和洗牌练习…',flush=True)
        for module in dict.fromkeys(m for m,_ in EXERCISES.values()):
            course.build([i for i,(m,_) in EXERCISES.items() if m==module])
        if args.test:
            return int(not all(course.flags.values()))
        serve(course,args.no_browser)
    return 0


if __name__=='__main__':
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print('游戏服务已结束。')
    except (OSError,subprocess.CalledProcessError) as error:
        print('启动失败。请检查编译报错、目录写权限或本机端口。',error)
        sys.exit(2)
