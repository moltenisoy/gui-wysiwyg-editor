@echo off
REM Alternative Compilation script using nwjs-builder-phoenix
REM This script provides an alternative method to compile to EXE

echo ========================================
echo WYSIWYG Editor - Alternative EXE Compiler
echo Using nwjs-builder-phoenix
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js detected.
echo.

REM Check if dependencies are installed
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Install nwjs-builder-phoenix
echo.
echo Installing nwjs-builder-phoenix...
call npm install --save-dev nwjs-builder-phoenix
if errorlevel 1 (
    echo ERROR: Failed to install nwjs-builder-phoenix
    pause
    exit /b 1
)

REM Build the application
echo.
echo ========================================
echo Building production version...
echo ========================================
echo.

call npm run build
if errorlevel 1 (
    echo ERROR: Build failed
    pause
    exit /b 1
)

REM Create nwjs package.json in dist folder
echo.
echo Creating NW.js configuration...
(
    echo {
    echo   "name": "wysiwyg-editor",
    echo   "version": "1.0.0",
    echo   "main": "index.html",
    echo   "window": {
    echo     "title": "WYSIWYG Interface Editor",
    echo     "width": 1400,
    echo     "height": 900,
    echo     "min_width": 1024,
    echo     "min_height": 768
    echo   }
    echo }
) > dist\package.json

echo.
echo ========================================
echo Packaging with NW.js...
echo ========================================
echo.

REM Run nwjs-builder
call npx nwbuild --mode=build --platform=win --arch=x64 --outDir=dist-nwjs dist
if errorlevel 1 (
    echo ERROR: Packaging failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo Compilation Complete!
echo ========================================
echo.
echo The Windows executable has been created in:
echo   dist-nwjs/
echo.
pause
