@echo off
setlocal
title Mystera Lab - Build
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 goto missing
node.exe build.cjs
if errorlevel 1 goto failed
start "" explorer.exe "%CD%\dist"
popd
exit /b 0
:missing
echo Install Node.js 22 or later from https://nodejs.org/ and then reopen this launcher.
:failed
echo Could not build the lab. See the message above.
popd
pause
exit /b 1
