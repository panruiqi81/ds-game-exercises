"""拼接大文件，校验后再写入运行目录。"""
import hashlib
import os
from pathlib import Path
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def join_parts(target, output, expected):
    digest = hashlib.sha256()
    for part in sorted(target.parent.glob(target.name + '.[0-9][0-9][0-9]')):
        data = part.read_bytes()
        digest.update(data)
        output.write(data)
    if digest.hexdigest() != expected:
        raise OSError(f'{target.name} 分卷缺失或损坏')


def prepare_movie():
    movie = ROOT / 'game' / 'student-opening.mp4'
    if movie.exists():
        return
    with tempfile.TemporaryDirectory(dir=movie.parent) as folder:
        tmp = Path(folder) / movie.name
        with tmp.open('wb') as out:
            join_parts(movie, out, 'd107e2292e8aae6dcd60a83bcbc7c7ab07898eb6cac8e8bd0ac32dded219b4e9')
        os.replace(tmp, movie)


def prepare_gcc():
    runtime = ROOT / 'runtime'
    if (runtime / 'gcc' / 'bin' / 'gcc.exe').is_file():
        return
    print('正在解压 GCC…', flush=True)
    with tempfile.TemporaryDirectory(dir=runtime) as folder:
        archive = Path(folder) / 'gcc.zip'
        with archive.open('wb') as out:
            join_parts(runtime / archive.name, out, '0c4ea862100f686e180d444e9dda2bdef687f6864159a54482ebc3db22deaa8d')
        with zipfile.ZipFile(archive) as package:
            package.extractall(folder)
        (Path(folder) / 'gcc').rename(runtime / 'gcc')
