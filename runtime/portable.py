"""Windows 课堂包入口。只在当前进程及其子进程中设置工具链。"""
import http.client
from http.server import BaseHTTPRequestHandler, HTTPServer
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import threading

ROOT = Path(__file__).resolve().parents[1]
GCC = ROOT / 'runtime' / 'gcc' / 'bin' / 'gcc.exe'
# GCC 的汇编器和链接器可能使用不同的 Windows 代码页。工具、库和
# 所有中间文件都用相对于解压目录的 ASCII 路径，避免依赖短文件名。
LIB = './runtime/gcc/lib'
TARGET = LIB + '/gcc/x86_64-w64-mingw32/16.2.0'
FLAGS = ('-B./runtime/gcc/bin/', '-B'+TARGET+'/', '-B'+LIB+'/',
         '-L'+TARGET, '-L'+LIB, '-save-temps=obj')
MODULES = {
    'graph': (18, 19, 20, 21, 32),
    'linked_list': (1, 2, 3, 9, 12, 31),
    'queue': (5, 24, 25, 27, 28),
    'search': (14, 16, 17),
    'sort': (8, 10, 15, 30),
    'stack': (6, 7, 13, 22, 23),
    'tree': (4, 11, 26, 29),
}


def configure():
    os.chdir(ROOT)
    runpy.run_path(str(ROOT / 'runtime' / 'assets.py'))['prepare_gcc']()
    if not GCC.is_file():
        raise SystemExit('找不到 runtime/gcc/bin/gcc.exe，请检查是否完整克隆或解压了项目。')
    for name in ('GCC_EXEC_PREFIX', 'COMPILER_PATH', 'LIBRARY_PATH', 'CPATH',
                 'C_INCLUDE_PATH', 'CPLUS_INCLUDE_PATH', 'BROWSER'):
        os.environ.pop(name, None)
    system = Path(os.environ['SystemRoot'])
    os.environ['PATH'] = os.pathsep.join(map(str, (GCC.parent, system/'System32', system)))
    os.environ['CC'] = str(GCC)
    # 在解压目录内编译，避免将学生的程序放进系统目录。
    work = ROOT / '.build'
    work.mkdir(exist_ok=True)
    tempfile.tempdir = str(work)
    for name in ('TMP', 'TEMP', 'TMPDIR'):
        os.environ[name] = str(work)


def self_check():
    print('1/4  包内 Python', sys.version.split()[0], sys.executable)
    print('2/4  包内 GCC', GCC)
    subprocess.run([GCC, '-dumpfullversion'], check=True, timeout=30)
    with tempfile.TemporaryDirectory() as folder:
        exe = Path(folder) / 'probe.exe'
        src = exe.with_suffix('.c')
        src.write_bytes(b'#include <stdio.h>\n#include <stdlib.h>\nint main(void){puts("OK");return 0;}\n')
        subprocess.run([GCC, *FLAGS, '-std=c11', src.relative_to(ROOT), '-lm', '-o',
                        exe.relative_to(ROOT)], check=True, timeout=60)
        if subprocess.check_output([exe], timeout=20).strip() != b'OK':
            raise SystemExit('编译出的程序没有返回预期结果。')
    print('3/4  游戏页面与分卷校验')
    pages, size, _ = runpy.run_path(str(ROOT / 'run.py'))['classroom_files']()
    print(f'     共 {len(pages)} 个文件，{size} 字节')
    print('4/4  测试本机网页连接')

    class Ping(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b'OK')

    with HTTPServer(('127.0.0.1', 0), Ping) as server:
        server.timeout = 5
        worker = threading.Thread(target=server.handle_request, daemon=True)
        worker.start()
        client = http.client.HTTPConnection(*server.server_address, timeout=5)
        try:
            client.request('GET', '/')
            if client.getresponse().read() != b'OK':
                raise SystemExit('本机连接异常。')
        finally:
            client.close()
            worker.join(6)
    print('环境自检通过。现在可以双击「运行游戏.bat」。')


def exercise(number):
    if number in (6,7):
        return runpy.run_path(str(ROOT/'stack'/'judge_stairs.py'))['main'](str(number),FLAGS)
    module = next((m for m, ids in MODULES.items() if number in ids), None)
    if not module:
        raise SystemExit('请输入 01 到 32 之间的题号。')
    with tempfile.TemporaryDirectory() as folder:
        exe = Path(folder) / 'test.exe'
        print(f'正在编译第 {number:02d} 题，模块 {module}')
        subprocess.run([GCC, *FLAGS, '-std=c11', '-O0',
                        '-DONLY='+module, 'check.c', f'{module}/{module}.c',
                        f'{module}/test_{module}.c', '-lm', '-o', exe.relative_to(ROOT)], check=True)
        subprocess.run([exe, '--probe'], check=True, timeout=20)
        return subprocess.run([exe, str(number)], timeout=3).returncode


def main():
    configure()
    if sys.argv[1:2] == ['--self-check']:
        self_check()
    elif sys.argv[1:2] == ['--exercise']:
        value = sys.argv[2] if len(sys.argv) > 2 else input('输入题号 01 至 32，按回车测试。 ').strip()
        return exercise(int(value) if value.isdecimal() and len(value) <= 2 else 0)
    else:
        return runpy.run_path(str(ROOT / 'run.py'))['main'](FLAGS)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(0)
    except subprocess.TimeoutExpired:
        sys.exit('运行超时。请检查循环、递归或本机程序启动限制。')
    except (OSError, subprocess.CalledProcessError, http.client.HTTPException) as exc:
        sys.exit(f'执行失败。请检查上方报错，并确认文件完整、解压目录可写且允许执行。\n{exc}')
