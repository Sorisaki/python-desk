@echo off
setlocal
title Python Desk
cd /d "%~dp0"
rem Everything below runs as one parsed block. The update step can rewrite this
rem file, and cmd.exe would otherwise keep reading the new file mid-run.
(
    if exist "..\..\.git" if exist "tools\update-from-github.ps1" "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "tools\update-from-github.ps1"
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
    exit /b 0
)
