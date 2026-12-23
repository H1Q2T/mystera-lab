@echo off
setlocal
pushd "%~dp0" || exit /b 1
if "%~1"=="" (
  echo Drag your new Crossroads capture JSON onto this file to fill missing tiles.
  goto done
)
node.exe tools\merge-crossroads.cjs "%~f1"
if errorlevel 1 goto done
node.exe build.cjs
:done
popd
pause
