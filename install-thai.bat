@echo off
setlocal EnableExtensions
rem ThaiOffice: Thai UI for ONLYOFFICE Desktop Editors
rem Double-click normally (NOT "Run as administrator").
rem Step 1 sets Thai for the logged-in user, step 2 asks for admin to copy files.

if /i "%~1"=="__copy" goto :copy

echo [1/2] Setting Thai language for user %USERNAME% ...
reg add "HKCU\Software\ONLYOFFICE\DesktopEditors" /v locale /t REG_SZ /d th /f >nul
if errorlevel 1 (echo Failed to set registry. & pause & exit /b 1)

echo [2/2] Copying language files (Windows will ask for admin permission) ...
powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -ArgumentList '__copy' -Verb RunAs -Wait"
if errorlevel 1 (echo Admin permission was not granted. Files were not copied. & pause & exit /b 1)
if exist "%TEMP%\thaioffice_ok.txt" (
  del "%TEMP%\thaioffice_ok.txt" >nul 2>&1
  echo.
  echo Done. Open ONLYOFFICE again - the menus will be in Thai.
) else (
  echo.
  echo Copy step did not finish. See the admin window message.
)
pause
exit /b 0

:copy
call :findapp
if not defined APP (
  echo ONLYOFFICE Desktop Editors was not found on this computer.
  pause
  exit /b 1
)
echo ONLYOFFICE found at: %APP%
taskkill /im editors.exe /f >nul 2>&1
taskkill /im DesktopEditors.exe /f >nul 2>&1
xcopy "%~dp0th\*" "%APP%\editors\web-apps\apps\" /s /y /i >nul
if errorlevel 1 (echo Failed to copy th.json files. & pause & exit /b 1)
if not exist "%APP%\langs" mkdir "%APP%\langs"
copy /y "%~dp0desktop\th.qm" "%APP%\langs\th.qm" >nul
if errorlevel 1 (echo Failed to copy th.qm. & pause & exit /b 1)
echo Patching Home page...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0desktop\patch-home.ps1" -App "%APP%" -Mode install
echo Installing BAHTTEXT...
xcopy "%~dp0bahttext\plugin\*" "%APP%\editors\sdkjs-plugins\{7B41C5D2-3E8A-4F6B-9C17-BA8777E87001}\" /s /y /i >nul
if errorlevel 1 (echo Failed to copy the BAHTTEXT plugin. & pause & exit /b 1)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0bahttext\patch-bahttext.ps1" -App "%APP%" -Mode install
if errorlevel 1 (echo BAHTTEXT was not fully installed: PDF files may show #NAME?. & pause)
rem default for other users on this PC who never changed the language
reg add "HKLM\Software\ONLYOFFICE\DesktopEditors" /v locale /t REG_SZ /d th /f >nul 2>&1
echo ok> "%TEMP%\thaioffice_ok.txt"
exit /b 0

:findapp
set "APP="
for /f "tokens=2,*" %%a in ('reg query "HKLM\Software\ONLYOFFICE\DesktopEditors" /v AppPath 2^>nul ^| find "AppPath"') do set "APP=%%b"
if defined APP if exist "%APP%\editors\web-apps\apps" exit /b 0
set "APP="
for %%p in ("%ProgramFiles%\ONLYOFFICE\DesktopEditors" "%ProgramFiles(x86)%\ONLYOFFICE\DesktopEditors" "%LOCALAPPDATA%\Programs\ONLYOFFICE\DesktopEditors") do (
  if not defined APP if exist "%%~p\editors\web-apps\apps" set "APP=%%~p"
)
exit /b 0
