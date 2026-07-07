@echo off
title Fluid Canvas
cls
echo.
echo   ================================
echo      Fluid Canvas
echo      Your spatial knowledge space
echo   ================================
echo.

:: Check for portable Node.js first
if exist "%~dp0node\node.exe" (
    set "NODE=%~dp0node\node.exe"
    set "NPX=%~dp0node\npx.cmd"
    echo   Using portable Node.js
    goto :start
)

:: Check for system Node.js
where node >nul 2>&1
if %errorlevel% equ 0 (
    set "NODE=node"
    set "NPX=npx"
    echo   Using system Node.js
    goto :start
)

:: No Node.js found - offer to download
echo   Node.js not found!
echo.
echo   Option 1: Install Node.js from https://nodejs.org
echo   Option 2: Download portable Node.js (auto-setup)
echo.
set /p choice="  Download portable Node.js? (Y/N): "
if /i "%choice%"=="Y" goto :download
echo   Please install Node.js and try again.
pause
exit /b 1

:download
echo.
echo   Downloading portable Node.js...
powershell -Command "& { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-win-x64.zip' -OutFile '%~dp0node-portable.zip' }"
if not exist "%~dp0node-portable.zip" (
    echo   Download failed. Please install Node.js manually from https://nodejs.org
    pause
    exit /b 1
)
echo   Extracting...
powershell -Command "Expand-Archive -Path '%~dp0node-portable.zip' -DestinationPath '%~dp0' -Force"
rename "%~dp0node-v20.18.0-win-x64" node
del "%~dp0node-portable.zip"
set "NODE=%~dp0node\node.exe"
set "NPX=%~dp0node\npx.cmd"
echo   Portable Node.js ready!
echo.

:start
:: Install dependencies if needed
if not exist "%~dp0node_modules" (
    echo   Installing dependencies...
    cd /d "%~dp0"
    call npm install
    echo.
)

:: Build if needed
if not exist "%~dp0dist\index.cjs" (
    echo   Building app...
    cd /d "%~dp0"
    call npm run build
    echo.
)

:: Initialize database
echo   Initializing database...
cd /d "%~dp0"
call %NPX% drizzle-kit push 2>nul

echo.
echo   ======================================
echo     Canvas:  http://localhost:5000
echo     Data:    data.db (in this folder)
echo   ======================================
echo.
echo   Opening browser...

:: Open browser after short delay
start "" "http://localhost:5000"

echo   Press Ctrl+C to stop the server.
echo.

:: Start the server
cd /d "%~dp0"
set NODE_ENV=production
%NODE% dist/index.cjs
pause
