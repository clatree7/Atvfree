@echo off
chcp 65001 >nul
title A tv
cd /d "%~dp0"
set "ATV_PYTHON=si"
py -3 --version >nul 2>nul
if not errorlevel 1 (
  py -3 avvia.py || pause
  goto :eof
)
python --version >nul 2>nul
if not errorlevel 1 (
  python avvia.py || pause
  goto :eof
)
set "ATV_PYTHON=no"
start "" "%~dp0app\index.html"
