@echo off
echo ============================================
echo   Checking Database with Python
echo ============================================
echo.
echo This will NOT ask for password!
echo.

cd /d "%~dp0"
venv\Scripts\python check_database.py

echo.
echo ============================================
pause
