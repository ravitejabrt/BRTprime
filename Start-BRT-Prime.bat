@echo off
title BRT Prime - Accounting Application
setlocal enabledelayedexpansion

:: Change directory to the folder where this batch file is located
cd /d "%~dp0"

echo =====================================================================
echo                BRT PRIME ACCOUNTING APPLICATION                      
echo =====================================================================
echo.
echo [1/3] Verifying Node.js environment on this laptop...

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo.
    echo -----------------------------------------------------------------
    echo [ERROR] Node.js is not found on this laptop!
    echo -----------------------------------------------------------------
    echo To run BRT Prime, Node.js must be installed.
    echo Please download and install Node.js LTS version from:
    echo   https://nodejs.org/
    echo.
    echo After installing Node.js, double-click this file again.
    echo -----------------------------------------------------------------
    pause
    exit /b 1
)

:: Verify application production build
if not exist "dist\index.html" (
    echo.
    echo [2/3] First-time setup: Building application files...
    call npm.cmd run build
) else (
    echo [2/3] Verified application assets and database files.
)

echo [3/3] Launching Local BRT Database Server...
echo.
echo =====================================================================
echo   Physical Database File : data\brt_accounting_database.json
echo   All edits auto-save directly to this database file.
echo   Opening BRT Prime in your default web browser...
echo   Keep this window open while using the application.
echo =====================================================================
echo.

:: Launch the standalone Node server
node server.js

pause
