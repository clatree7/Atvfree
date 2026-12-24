@echo off
chcp 65001 >nul
title A tv
set "ATV_DA=%~dp0programma"
set "ATV_DEST=%LOCALAPPDATA%\A tv"
if not exist "%ATV_DA%\app\index.html" (
  echo Prima estrai tutto lo zip: tasto destro, Estrai tutto. Poi riprova.
  pause
  exit /b 1
)
echo Installo A tv...
xcopy "%ATV_DA%" "%ATV_DEST%" /E /I /H /Y /Q >nul
if errorlevel 1 (
  echo Copia non riuscita. Chiudi A tv e riprova.
  pause
  exit /b 1
)
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; Get-ChildItem -LiteralPath $env:ATV_DEST -Recurse -File | Unblock-File; $w=New-Object -ComObject WScript.Shell; function Icona($dove,$nome,$file){ $l=$w.CreateShortcut((Join-Path ([Environment]::GetFolderPath($dove)) ($nome+'.lnk'))); $l.TargetPath=(Join-Path $env:ATV_DEST $file); $l.WorkingDirectory=$env:ATV_DEST; $l.IconLocation=(Join-Path $env:ATV_DEST 'atv.ico'); $l.WindowStyle=7; $l.Save() }; Icona 'Desktop' 'A tv' 'Avvia A tv.bat'; Icona 'Programs' 'A tv' 'Avvia A tv.bat'; Icona 'Programs' 'Disinstalla A tv' 'Disinstalla A tv.bat'"
if errorlevel 1 (
  echo A tv e' installata, ma non sono riuscito a creare l'icona.
  echo Per aprirla: "%ATV_DEST%\Avvia A tv.bat"
  pause
)
call "%ATV_DEST%\Avvia A tv.bat"
if "%ATV_PYTHON%"=="no" (
  echo.
  echo A tv e' pronta: da ora usa l'icona "A tv" sul desktop.
  echo Per vedere anche gli orari dei programmi serve Python, gratis: https://www.python.org/downloads/
  pause
)
