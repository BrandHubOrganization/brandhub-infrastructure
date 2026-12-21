@echo off
setlocal EnableExtensions
set "APP_URL=%~1"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"
set "CHECK=%~2"
set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "CANVA_URL=https://www.canva.com/design/DAHasCmo3vk/_1geqVdenWYfW5RSa8oN8g/edit"
set "EXT_DIR=%~dp0brandhub-demo-extension"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubDualMachineA"

if not exist "%EXT_DIR%\manifest.json" (
    echo [LOI] Khong tim thay extension: "%EXT_DIR%"
    exit /b 1
)
where node.exe >nul 2>nul && (
    node "%~dp0check-presets.cjs" || exit /b 1
)
call :findBrowser BRAVE "BraveSoftware\Brave-Browser\Application\brave.exe"
if not defined BRAVE (
    echo [LOI] Can cai Brave de khoi chay May A.
    exit /b 1
)
call :findBrowser CHROME "Google\Chrome\Application\chrome.exe"
if not defined CHROME (
    echo [LOI] Can cai Chrome de khoi chay May A.
    exit /b 1
)
call :findBrowser EDGE "Microsoft\Edge\Application\msedge.exe"
if not defined EDGE (
    echo [LOI] Can cai Edge de khoi chay May A.
    exit /b 1
)

echo [MAY A - TV TRAI] %APP_URL%
echo Thu muc nap Kit mot lan (v1.6.9): "%EXT_DIR%"
if /i "%CHECK%"=="--check" (
    echo A3_Admin: "%EDGE%" --user-data-dir="%PROFILE_ROOT%\A3_Admin_Edge"
    echo A2_Owner: "%CHROME%" --user-data-dir="%PROFILE_ROOT%\A2_Owner_Chrome"
    echo A1_Manager: "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\A1_Manager_Brave"
    echo A4_Guest_Quote: "%EDGE%" --user-data-dir="%PROFILE_ROOT%\A4_Guest_Edge" "%APP_URL%/packages/share/goi-tuyen-sinh-dh-fpt-2027"
    exit /b 0
)

start "" "%EDGE%" --user-data-dir="%PROFILE_ROOT%\A3_Admin_Edge" --no-first-run --no-default-browser-check --new-window "%APP_URL%/admin?view=revenue"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%EDGE%" --user-data-dir="%PROFILE_ROOT%\A3_Admin_Edge" --no-first-run --no-default-browser-check "%APP_URL%/admin?view=moderation"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%EDGE%" --user-data-dir="%PROFILE_ROOT%\A3_Admin_Edge" --no-first-run --no-default-browser-check "%APP_URL%/admin?view=plans"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%EDGE%" --user-data-dir="%PROFILE_ROOT%\A4_Guest_Edge" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/packages/share/goi-tuyen-sinh-dh-fpt-2027"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\A1_Manager_Brave" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/campaigns"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\A1_Manager_Brave" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/tasks"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\A1_Manager_Brave" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\A1_Manager_Brave" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/posts/d7e00000-0000-4000-8000-000000000401"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%CHROME%" --user-data-dir="%PROFILE_ROOT%\A2_Owner_Chrome" --no-first-run --no-default-browser-check --new-window "%CANVA_URL%"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%CHROME%" --user-data-dir="%PROFILE_ROOT%\A2_Owner_Chrome" --no-first-run --no-default-browser-check "%APP_URL%/agency/359a1839-18c7-48e2-8a68-f5f68c3375b6/media-packages"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%CHROME%" --user-data-dir="%PROFILE_ROOT%\A2_Owner_Chrome" --no-first-run --no-default-browser-check "%APP_URL%/agency/359a1839-18c7-48e2-8a68-f5f68c3375b6/credit"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%CHROME%" --user-data-dir="%PROFILE_ROOT%\A2_Owner_Chrome" --no-first-run --no-default-browser-check "%APP_URL%/subscription/plans"
if errorlevel 1 exit /b 1

exit /b 0

:findBrowser
set "%~1="
for %%D in ("%ProgramFiles%" "%ProgramFiles(x86)%" "%LOCALAPPDATA%") do (
    if not defined %~1 if exist "%%~D\%~2" set "%~1=%%~D\%~2"
)
exit /b 0
