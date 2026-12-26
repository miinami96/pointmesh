@echo off
title PointMesh
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js. Hay cai ban LTS tu https://nodejs.org roi bam dup lai nut nay.
  start https://nodejs.org
  pause
  exit /b 1
)
rem Thu muc chua tep quet hien o man hinh dau. Doi duong dan o day neu can.
if not defined DU_LIEU if exist "%~dp0..\DA1" set "DU_LIEU=%~dp0..\DA1"
if not defined DU_LIEU set "DU_LIEU=%~dp0"
set MO=1
echo Dang mo PointMesh. De cua so nay chay, dong no la tat web.
node may_chu.js
if errorlevel 1 pause
