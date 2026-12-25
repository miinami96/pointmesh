@echo off
title PointMesh
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js. Hay cai ban LTS tu https://nodejs.org roi bam dup lai file nay.
  pause
  exit /b 1
)
rem Dung chung thu vien Express da cai o web_threejs neu co, khong thi cai moi
if exist "..\web_threejs\node_modules\express" set "NODE_PATH=%~dp0..\web_threejs\node_modules"
if not defined NODE_PATH if not exist "node_modules\express" call npm install
if not defined NODE_PATH if not exist "node_modules\express" (
  echo Cai thu vien bi loi. Kiem tra mang roi bam dup lai file nay.
  pause
  exit /b 1
)
start "" /b cmd /c "timeout /t 2 >nul & start http://127.0.0.1:3000/"
node server.js
pause
