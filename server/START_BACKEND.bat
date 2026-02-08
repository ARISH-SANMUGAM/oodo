@echo off
echo ============================================
echo   ODO HACKATHON - BACKEND COMPLETE TEST
echo ============================================
echo.

cd /d "%~dp0"

echo [1/3] Running comprehensive tests...
venv\Scripts\python complete_test.py > test_results.txt 2>&1

echo.
echo [2/3] Test Results:
echo ----------------------------------------
type test_results.txt
echo ----------------------------------------

echo.
echo [3/3] Starting Backend Server...
echo.
echo Server will start on http://localhost:8000
echo Press Ctrl+C to stop the server
echo.
pause

venv\Scripts\python -m uvicorn main:app --reload --port 8000
