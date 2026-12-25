"""独立测试客栈两题，课堂编译器与启动脚本都检测实际的递归调用。"""
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


def main(which='06', flags=()):
    root = Path(__file__).resolve().parent.parent
    compiler = os.environ.get('CC') or shutil.which('cc') or shutil.which('gcc') or shutil.which('clang')
    if not compiler:
        print('找不到 C11 编译器。请安装 GCC 或 Clang。')
        return 2
    which = which.zfill(2)
    if which not in ('06', '07'):
        print('请输入 06 或 07。')
        return 2
    index = which
    with tempfile.TemporaryDirectory() as tmp:
        exe = Path(tmp) / ('stairs.exe' if os.name == 'nt' else 'stairs')
        output = exe.relative_to(root) if root in exe.parents else exe
        cmd = [compiler, *flags, '-std=c11', '-O0', '-DONLY=stack', '-DSTAIR_TRACE',
               '-finstrument-functions', 'check.c', 'stack/stack.c', 'stack/test_stack.c',
               '-lm', '-o', str(output)]
        if subprocess.run(cmd, cwd=root).returncode:
            print('CE 编译失败。')
            return 2
        try:
            subprocess.run([str(exe), '--probe'], cwd=root, check=True, timeout=20)
            return subprocess.run([str(exe), index], cwd=root, timeout=3).returncode
        except subprocess.TimeoutExpired:
            print('TLE 超时：第 '+index+' 题运行超时，已终止测试进程。')
            return 1


if __name__ == '__main__':
    raise SystemExit(main(sys.argv[1] if len(sys.argv)>1 else '06'))
