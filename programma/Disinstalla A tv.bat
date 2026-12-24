@echo off
chcp 65001 >nul
title A tv
set "ATV_DEST=%LOCALAPPDATA%\A tv"
powershell -NoProfile -Command "foreach($n in @('Desktop','A tv'),@('Programs','A tv'),@('Programs','Disinstalla A tv')){ Remove-Item -LiteralPath (Join-Path ([Environment]::GetFolderPath($n[0])) ($n[1]+'.lnk')) -ErrorAction SilentlyContinue }"
cd /d "%TEMP%"
if exist "%ATV_DEST%\app\index.html" (goto) 2>nul & rd /s /q "%ATV_DEST%"
