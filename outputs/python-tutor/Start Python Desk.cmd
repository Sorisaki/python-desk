@echo off
setlocal
title Python Desk
cd /d "%~dp0"
rem The launcher runs as one block so cmd.exe reads it once. A GitHub update
rem that rewrites this file cannot then derail the window that is running it.
(
  if not exist "windows\node.exe" (
    echo Extract the full Python Desk ZIP before starting.
    pause
    exit /b 1
  )
  "windows\node.exe" tools\update.mjs
  if errorlevel 10 if not errorlevel 11 (
    "windows\node.exe" start.mjs --stop
    git merge --ff-only --quiet FETCH_HEAD
    if errorlevel 1 (
      echo The update could not be applied, so the copy on this computer starts as it is.
    ) else (
      echo Python Desk now matches GitHub main.
    )
  )
  echo Starting Python Desk...
  "windows\node.exe" start.mjs --open
  if errorlevel 1 (
    pause
    exit /b 1
  )
  exit /b 0
)
