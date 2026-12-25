@echo off
title PointMesh - cong khai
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
if not exist "cloudflared.exe" (
  echo Dang tai cloudflared tu GitHub cua Cloudflare, chi can tai mot lan...
  curl.exe -L --fail -o cloudflared.tmp https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe
  if errorlevel 1 (
    echo Tai khong duoc. Kiem tra mang roi bam dup lai file nay.
    del cloudflared.tmp 2>nul
    pause
    exit /b 1
  )
  ren cloudflared.tmp cloudflared.exe
)
start "May chu PointMesh" /min cmd /k node server.js
timeout /t 2 >nul
echo.
echo ============================================================
echo  Tim dong co dia chi dang  https://....trycloudflare.com
echo  Do la link cong khai, ai co link cung mo duoc.
echo  Link chi song khi cua so nay con mo. Moi lan chay ra link moi.
echo  Muon tat: dong cua so nay va cua so "May chu PointMesh".
echo ============================================================
echo.
cloudflared.exe tunnel --url http://127.0.0.1:3000
pause
