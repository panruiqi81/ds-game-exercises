@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
pushd "%~dp0" || goto failed
if not exist "runtime\python\python.exe" goto missing
if not exist "runtime\portable.py" goto missing
"runtime\python\python.exe" -I -X utf8 -u "runtime\portable.py" --self-check %*
set "rc=%errorlevel%"
popd
if not "%rc%"=="0" goto wait
if "--self-check"=="" exit /b 0
:wait
pause
exit /b %rc%
:missing
popd
:failed
echo Please extract the complete ZIP into a writable folder before running.
pause
exit /b 2
