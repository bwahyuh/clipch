@echo off
REM ============================================
REM ClipCash Production Launcher
REM For installed version (C:\Program Files\ClipCash\)
REM ============================================

cd /d "%~dp0"
REM Set project root and remove trailing backslash
set "CLIPCASH_PROJECT_ROOT=%~dp0"
if "%CLIPCASH_PROJECT_ROOT:~-1%"=="\" set "CLIPCASH_PROJECT_ROOT=%CLIPCASH_PROJECT_ROOT:~0,-1%"

echo [DEBUG] CLIPCASH_PROJECT_ROOT set to: %CLIPCASH_PROJECT_ROOT%
echo [DEBUG] Current working directory: %CD%
echo.

echo.
echo ============================================
echo   ClipCash - Video Clipper
echo ============================================
echo.

REM Check for installed files
if exist "bin\node.exe" (
    if exist "apps\web\server.js" (
        set "NODE_EXE=bin\node.exe"
        set "SERVER_JS=apps\web\server.js"
        goto :found
    )
)

echo [ERROR] ClipCash files not found!
echo.
echo Please reinstall ClipCash.
echo.
pause
exit /b 1

:found
echo [OK] Starting ClipCash server...
echo Server: http://localhost:3001
echo.
echo [DEBUG] Environment check:
echo [DEBUG] CLIPCASH_PROJECT_ROOT: %CLIPCASH_PROJECT_ROOT%
echo [DEBUG] PORT: %PORT%
echo [DEBUG] NODE_EXE: %NODE_EXE%
echo [DEBUG] SERVER_JS: %SERVER_JS%
echo.
echo Press Ctrl+C to stop
echo ============================================
echo.

REM Open browser after 2 seconds
start "" "http://localhost:3001" 2>nul
timeout /t 2 /nobreak >nul

REM Start server with PORT=3001
set PORT=3001
"%NODE_EXE%" "%SERVER_JS%"
