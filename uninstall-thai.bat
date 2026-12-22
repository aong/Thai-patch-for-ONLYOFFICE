@echo off
setlocal EnableExtensions
rem Switch ONLYOFFICE back to English and remove the Thai files.
rem Double-click normally (NOT "Run as administrator").

if /i "%~1"=="__remove" goto :remove

reg add "HKCU\Software\ONLYOFFICE\DesktopEditors" /v locale /t REG_SZ /d en-US /f >nul
echo Language for user %USERNAME% set back to English.
echo Removing Thai files (Windows will ask for admin permission) ...
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -ArgumentList '__remove' -Verb RunAs -Wait"
echo Done. Restart ONLYOFFICE.
pause
exit /b 0

:remove
set "APP="
for /f "tokens=2,*" %%a in ('reg query "HKLM\Software\ONLYOFFICE\DesktopEditors" /v AppPath 2^>nul ^| find "AppPath"') do set "APP=%%b"
if not defined APP set "APP=%ProgramFiles%\ONLYOFFICE\DesktopEditors"
if not exist "%APP%\editors\web-apps\apps" exit /b 1
taskkill /im editors.exe /f >nul 2>&1
taskkill /im DesktopEditors.exe /f >nul 2>&1
for /r "%APP%\editors\web-apps\apps" %%f in (th.json) do if exist "%%f" del /q "%%f"
if exist "%APP%\langs\th.qm" del /q "%APP%\langs\th.qm"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0desktop\patch-home.ps1" -App "%APP%" -Mode uninstall
if exist "%APP%\editors\sdkjs-plugins\{7B41C5D2-3E8A-4F6B-9C17-BA8777E87001}" rd /s /q "%APP%\editors\sdkjs-plugins\{7B41C5D2-3E8A-4F6B-9C17-BA8777E87001}"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bahttext\patch-bahttext.ps1" -App "%APP%" -Mode uninstall
reg add "HKLM\Software\ONLYOFFICE\DesktopEditors" /v locale /t REG_SZ /d en-US /f >nul 2>&1
exit /b 0
