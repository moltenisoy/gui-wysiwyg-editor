@echo off
REM Compilation script for WYSIWYG Editor (Main React/TypeScript App)
REM This script compiles the main application to a Windows executable using Electron

echo ========================================
echo WYSIWYG Editor - Compile to EXE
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

REM Install Electron and electron-builder if not present
echo.
echo Checking Electron dependencies...
call npm list electron >nul 2>&1
if errorlevel 1 (
    echo Installing Electron...
    call npm install --save-dev electron electron-builder
)

REM Create Electron main file if it doesn't exist
if not exist "electron-main.js" (
    echo Creating Electron main process file...
    (
        echo const { app, BrowserWindow } = require('electron'^);
        echo const path = require('path'^);
        echo.
        echo function createWindow('^) {
        echo   const win = new BrowserWindow({
        echo     width: 1400,
        echo     height: 900,
        echo     webPreferences: {
        echo       nodeIntegration: false,
        echo       contextIsolation: true
        echo     },
        echo     icon: path.join(__dirname, 'icon.ico'^)
        echo   }^);
        echo.
        echo   if (app.isPackaged^) {
        echo     win.loadFile(path.join(__dirname, 'dist', 'index.html'^)^);
        echo   } else {
        echo     win.loadURL('http://localhost:5173'^);
        echo     win.webContents.openDevTools('^);
        echo   }
        echo }
        echo.
        echo app.whenReady('^).then(createWindow^);
        echo.
        echo app.on('window-all-closed', ('^) =^> {
        echo   if (process.platform !== 'darwin'^) {
        echo     app.quit('^);
        echo   }
        echo }^);
        echo.
        echo app.on('activate', ('^) =^> {
        echo   if (BrowserWindow.getAllWindows('^).length === 0^) {
        echo     createWindow('^);
        echo   }
        echo }^);
    ) > electron-main.js
)

REM Update package.json with Electron build configuration
echo.
echo Updating package.json for Electron build...
node -e "const fs=require('fs');const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));pkg.main='electron-main.js';pkg.scripts=pkg.scripts||{};pkg.scripts['electron']='electron .';pkg.scripts['electron:build']='npm run build && electron-builder';pkg.build={appId:'com.wysiwyg.editor',productName:'WYSIWYG Editor',directories:{output:'dist-electron'},files:['dist/**/*','electron-main.js','package.json'],win:{target:'nsis',icon:'icon.ico'},nsis:{oneClick:false,allowToChangeInstallationDirectory:true}};fs.writeFileSync('package.json',JSON.stringify(pkg,null,2));"

echo.
echo ========================================
echo Building production version...
echo ========================================
echo.

REM Build the React app
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed
    pause
    exit /b 1
)

echo.
echo ========================================
echo Packaging for Windows...
echo ========================================
echo.

REM Package with Electron
call npx electron-builder --win --x64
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
echo   dist-electron/
echo.
echo You can find:
echo   - WYSIWYG Editor Setup.exe (installer)
echo   - Unpacked application folder
echo.
pause
