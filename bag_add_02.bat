@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
pushd "%~dp0" || goto missing
if not exist "runtime\python\python.exe" goto wrongdir
if not exist "runtime\portable.py" goto wrongdir
if not exist "linked_list\linked_list.c" goto wrongdir
"runtime\python\python.exe" -I -X utf8 -u -c "import sys,pathlib; exec(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8').rsplit('#--PYTHON--#',1)[1])" "%~f0"
set "rc=%errorlevel%"
popd
pause
exit /b %rc%
:wrongdir
popd
:missing
echo 请把本文件放在已解压的 TZH 文件夹内，与 测试练习.bat 放在一起。
pause
exit /b 2
#--PYTHON--#
import runpy, subprocess, tempfile, re
from pathlib import Path
env = runpy.run_path("runtime/portable.py")
env["configure"]()
root = env["ROOT"]
src = Path("linked_list/linked_list.c")
test = Path("linked_list/test_linked_list.c")
s = src.read_text(encoding="utf-8-sig",errors="replace")
print("本次编译的源文件，请与 VS Code 中的文件路径核对")
print(src.resolve())
match = re.search(r"\bint\s+bag_add\s*\([^)]*\)\s*\{([^{}]*)\}", s)
if match and re.fullmatch(r"\s*return\s+-2\s*;\s*",match[1]):
    print("发现未完成的模板，当前文件的 bag_add 只有 return -2。")
elif "bag_add" in s:
    print("磁盘上的函数开头")
    print("\n".join(s[s.index("bag_add"):].splitlines()[:5]))
data = test.read_bytes()
old = b"EXPECT(bag_add(&head,0,1)==1);"
new = br'''int diag_result = bag_add(&head,0,1); printf("  bag_add(&head,0,1) = %d   (expected 1)\n",diag_result); fflush(stdout); EXPECT(diag_result==1);'''
if data.count(old)!=1:
    sys.exit("第 02 题的测试文件与课堂包版本不一致。")
with tempfile.TemporaryDirectory() as folder:
    temp = Path(folder).relative_to(root)
    probe = temp/"diag02.c"
    probe.write_bytes(data.replace(old,new))
    exe = temp/"diag02.exe"
    subprocess.run([env["GCC"],*env["FLAGS"],"-std=c11","-O0","-DONLY=linked_list","-Ilinked_list","check.c",src,probe,"-lm","-o",exe],check=True)
    subprocess.run([root/exe,"--probe"],check=True,timeout=20)
    result = subprocess.run([root/exe,"02"],timeout=5)
    if result.returncode:
        print("请核对最上面的路径和实际返回值。诊断只使用临时测试副本。")
    sys.exit(result.returncode)
