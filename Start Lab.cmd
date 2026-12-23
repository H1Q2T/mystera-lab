@echo off
setlocal
title Mystera Lab - Project
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 goto missing
node.exe build.cjs
if errorlevel 1 goto failed
echo Keep this window open while editing. Close it to stop the local lab.
node.exe project.cjs --open
if errorlevel 1 goto failed
popd
exit /b 0
:missing
echo Install Node.js 22 or later from https://nodejs.org/ and then reopen this launcher.
goto failed
:failed
echo Could not launch the lab. See the message above.
popd
pause
exit /b 1
