@echo off
REM Launcher script for WYSIWYG Editor Python Version

echo Starting WYSIWYG Editor...
python main_app.py

if errorlevel 1 (
    echo.
    echo ERROR: Failed to start the application.
    echo Make sure you have installed dependencies by running:
    echo   install_dependencies.bat
    echo.
    pause
)
