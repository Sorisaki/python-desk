@echo off
setlocal
title Python Desk
cd /d "%~dp0"
if not exist "windows\node.exe" (
    echo Extract the full Python Desk ZIP before starting.
    pause
    exit /b 1
)
echo Starting Python Desk...
"windows\node.exe" start.mjs --open
if errorlevel 1 (
    pause
    exit /b 1
)

