@echo off
setlocal EnableExtensions
set "APP_URL=%~1"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"
set "CHECK=%~2"
set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "EXT_DIR=%~dp0brandhub-demo-extension"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubDualMachineB"

if not exist "%EXT_DIR%\manifest.json" (
    echo [LOI] Khong tim thay extension: "%EXT_DIR%"
    exit /b 1
)
call :findBrowser BRAVE "BraveSoftware\Brave-Browser\Application\brave.exe"
if not defined BRAVE (
    echo [LOI] Can cai Brave de khoi chay May B.
    exit /b 1
)
call :findBrowser CHROME "Google\Chrome\Application\chrome.exe"
if not defined CHROME (
    echo [LOI] Can cai Chrome de khoi chay May B.
    exit /b 1
)

echo [MAY B] %APP_URL%
echo Thu muc nap Kit mot lan: "%EXT_DIR%"
if /i "%CHECK%"=="--check" (
    echo B2_Client: "%CHROME%" --user-data-dir="%PROFILE_ROOT%\B2_Client_Chrome"
    echo B1_Creator: "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\B1_Creator_Brave"
    exit /b 0
)

start "" "%CHROME%" --user-data-dir="%PROFILE_ROOT%\B2_Client_Chrome" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/portal" "%APP_URL%/workspaces/%WS_ID%/library"
if errorlevel 1 exit /b 1
start "" "%BRAVE%" --user-data-dir="%PROFILE_ROOT%\B1_Creator_Brave" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/editor?taskId=31a69211-9cec-30f0-b3f0-4e01ac3315a1&step=production" "%APP_URL%/workspaces/%WS_ID%/studio?media=image&taskId=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=brief"
if errorlevel 1 exit /b 1

exit /b 0

:findBrowser
set "%~1="
for %%D in ("%ProgramFiles%" "%ProgramFiles(x86)%" "%LOCALAPPDATA%") do (
    if not defined %~1 if exist "%%~D\%~2" set "%~1=%%~D\%~2"
)
exit /b 0
