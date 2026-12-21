@echo off
setlocal EnableExtensions
set "APP_URL=%~1"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"
set "CHECK=%~2"
set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "PERSONAL_WS_ID=0fadf9bd-5a73-4ec0-9729-efe5767f3684"
set "SOLO_TASK_ID=45b2b71d-9201-44f2-8dd4-9098aabf4bbb"
set "EXT_DIR=%~dp0brandhub-demo-extension"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubDualMachineB"

if not exist "%EXT_DIR%\manifest.json" (
    echo [LOI] Khong tim thay extension: "%EXT_DIR%"
    exit /b 1
)
where node.exe >nul 2>nul && (
    node "%~dp0check-presets.cjs" || exit /b 1
)
call :findBrowser BRAVE "BraveSoftware\Brave-Browser\Application\brave.exe"
call :findBrowser EDGE "Microsoft\Edge\Application\msedge.exe"
call :findBrowser CHROME "Google\Chrome\Application\chrome.exe"

:: Uu tien ho so da dang nhap san tren o dia (B1_Creator_Brave & B2_Client_Chrome), fallback muot sang Chrome + Edge
set "B1_EXE="
set "B1_PROFILE="
if exist "%PROFILE_ROOT%\B1_Creator_Brave" if defined BRAVE (
    set "B1_EXE=%BRAVE%"
    set "B1_PROFILE=%PROFILE_ROOT%\B1_Creator_Brave"
)
if not defined B1_EXE (
    if defined CHROME (
        set "B1_EXE=%CHROME%"
        set "B1_PROFILE=%PROFILE_ROOT%\B1_Creator_Chrome"
    ) else if defined BRAVE (
        set "B1_EXE=%BRAVE%"
        set "B1_PROFILE=%PROFILE_ROOT%\B1_Creator_Brave"
    )
)

set "B2_EXE="
set "B2_PROFILE="
if exist "%PROFILE_ROOT%\B2_Client_Chrome" if defined CHROME (
    set "B2_EXE=%CHROME%"
    set "B2_PROFILE=%PROFILE_ROOT%\B2_Client_Chrome"
)
if not defined B2_EXE (
    if defined EDGE (
        set "B2_EXE=%EDGE%"
        set "B2_PROFILE=%PROFILE_ROOT%\B2_Client_Edge"
    ) else if defined CHROME (
        set "B2_EXE=%CHROME%"
        set "B2_PROFILE=%PROFILE_ROOT%\B2_Client_Chrome"
    )
)

set "B3_EXE="
set "B3_PROFILE=%PROFILE_ROOT%\B3_Guest_Edge"
if defined EDGE (
    set "B3_EXE=%EDGE%"
) else if defined CHROME (
    set "B3_EXE=%CHROME%"
    set "B3_PROFILE=%PROFILE_ROOT%\B3_Guest_Chrome"
) else if defined BRAVE (
    set "B3_EXE=%BRAVE%"
    set "B3_PROFILE=%PROFILE_ROOT%\B3_Guest_Brave"
)

if not defined B1_EXE (
    echo [LOI] Can cai Brave hoac Chrome de khoi chay B1_Creator tren May B.
    exit /b 1
)
if not defined B2_EXE (
    echo [LOI] Can cai Chrome hoac Edge de khoi chay B2_Client tren May B.
    exit /b 1
)

echo [MAY B - TV PHAI] %APP_URL%
echo Thu muc nap Kit mot lan (v1.6.9): "%EXT_DIR%"
if /i "%CHECK%"=="--check" (
    echo B2_Client: "%B2_EXE%" --user-data-dir="%B2_PROFILE%"
    echo B1_Creator: "%B1_EXE%" --user-data-dir="%B1_PROFILE%"
    echo B3_Guest_Survey: "%B3_EXE%" --user-data-dir="%B3_PROFILE%" "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027"
    exit /b 0
)

start "" "%B3_EXE%" --user-data-dir="%B3_PROFILE%" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%B2_EXE%" --user-data-dir="%B2_PROFILE%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%B2_EXE%" --user-data-dir="%B2_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/portal"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%B2_EXE%" --user-data-dir="%B2_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/library"
if errorlevel 1 exit /b 1
echo Dang cho 20 giay truoc khi mo tab ke tiep...
timeout /t 20 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 20" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%PERSONAL_WS_ID%/editor?taskId=%SOLO_TASK_ID%&step=production"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=brief"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/studio?media=image&taskId=%TASK_ID%"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=production"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=review"
if errorlevel 1 exit /b 1
echo Dang cho 65 giay truoc khi mo tab ke tiep...
timeout /t 65 /nobreak >nul 2>nul || powershell.exe -NoProfile -NonInteractive -Command "Start-Sleep -Seconds 65" || exit /b 1
start "" "%B1_EXE%" --user-data-dir="%B1_PROFILE%" --no-first-run --no-default-browser-check "%APP_URL%/workspaces/%WS_ID%/calendar"
if errorlevel 1 exit /b 1

exit /b 0

:findBrowser
set "%~1="
for %%D in ("%ProgramFiles%" "%ProgramFiles(x86)%" "%LOCALAPPDATA%") do (
    if not defined %~1 if exist "%%~D\%~2" set "%~1=%%~D\%~2"
)
exit /b 0
