"""Run isolated tests or integrate into a fresh copy of the course project."""
import argparse
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parent
SOURCES = sorted((ROOT / 'solutions').glob('*.c'))


def test():
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp)
        code = '\n'.join(re.sub(r'^#include .*$', '', p.read_text(encoding='utf8'),
                                flags=re.M) for p in SOURCES)
        (folder / 'exercises.inc').write_text(code, encoding='utf8')
        exe = folder / 'test.exe'
        subprocess.run(['gcc', '-std=c11', '-Wall', '-Wextra', '-Werror',
                        '-I', tmp, str(ROOT / 'test.c'), '-o', str(exe)], check=True)
        subprocess.run([str(exe)], check=True)


def merge(src, dest):
    src, dest = src.resolve(), dest.resolve()
    if dest.exists() or src in dest.parents:
        raise ValueError('请指定原项目以外、尚不存在的输出目录')
    updates = {}
    for solution in SOURCES:
        path = Path(solution.stem) / solution.name
        old = (src / path).read_text(encoding='utf-8-sig')
        new = solution.read_text(encoding='utf8')
        # Both templates and solutions close each top-level function at column 0.
        functions = re.findall(r'^(?:int|bool|void) (\w+)\([^;{}]*\)\s*\{', new, re.M)
        for name in functions:
            pattern = re.compile(r'^(?:int|bool|void) '+name+r'\([^;{}]*\)\s*\{.*?^\}', re.M|re.S)
            if len(pattern.findall(old)) != 1:
                raise ValueError(f'{path}: 无法唯一定位 {name}')
            body = pattern.search(new).group()
            if name == 'is_symmetric':
                body = new[new.index('static bool mirror_pair'):].strip()
            old = pattern.sub(lambda _: body, old)
        updates[path] = '#include <limits.h>\n#include <stdlib.h>\n' + old
    shutil.copytree(src, dest, ignore=shutil.ignore_patterns('.git'))
    for path, code in updates.items():
        (dest / path).write_text(code, encoding='utf8')
    print(dest)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--merge', nargs=2, type=Path, metavar=('SOURCE', 'OUTPUT'))
    args = parser.parse_args()
    if args.merge:
        merge(*args.merge)
    else:
        test()
