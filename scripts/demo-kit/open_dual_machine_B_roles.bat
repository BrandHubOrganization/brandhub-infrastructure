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
call :findBrowser EDGE "Microsoft\Edge\Application\msedge.exe"
if not defined EDGE (
    echo [LOI] Can cai Edge de khoi chay May B.
    exit /b 1
)
call :findBrowser CHROME "Google\Chrome\Application\chrome.exe"
if not defined CHROME (
    echo [LOI] Can cai Chrome de khoi chay May B.
    exit /b 1
)

echo [MAY B - TV PHAI] %APP_URL%
echo Thu muc nap Kit mot lan: "%EXT_DIR%"
if /i "%CHECK%"=="--check" (
    echo B2_Client: "%EDGE%" --user-data-dir="%PROFILE_ROOT%\B2_Client_Edge"
    echo B1_Creator: "%CHROME%" --user-data-dir="%PROFILE_ROOT%\B1_Creator_Chrome"
    echo B3_Guest_Survey: "%CHROME%" --incognito "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027"
    exit /b 0
)

start "" "%CHROME%" --incognito --no-first-run --no-default-browser-check --new-window "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027"
if errorlevel 1 exit /b 1
start "" "%EDGE%" --user-data-dir="%PROFILE_ROOT%\B2_Client_Edge" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/portal" "%APP_URL%/workspaces/%WS_ID%/library"
if errorlevel 1 exit /b 1
start "" "%CHROME%" --user-data-dir="%PROFILE_ROOT%\B1_Creator_Chrome" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%PERSONAL_WS_ID%/editor?taskId=%SOLO_TASK_ID%&step=production" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=brief" "%APP_URL%/workspaces/%WS_ID%/studio?media=image&taskId=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=production" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=review" "%APP_URL%/workspaces/%WS_ID%/calendar"
if errorlevel 1 exit /b 1

exit /b 0

:findBrowser
set "%~1="
for %%D in ("%ProgramFiles%" "%ProgramFiles(x86)%" "%LOCALAPPDATA%") do (
    if not defined %~1 if exist "%%~D\%~2" set "%~1=%%~D\%~2"
)
exit /b 0
