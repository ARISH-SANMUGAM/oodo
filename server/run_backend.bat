@echo off
echo ========================================
echo   Auto-Fixing and Running ODO Backend
echo ========================================
echo.

:: 1. Ensure venv exists
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

:: 2. Install/Update requirements
echo Installing dependencies...
venv\Scripts\pip install -r requirements.txt

:: 3. Initialize Database
echo Initializing database...
venv\Scripts\python init_db.py

:: 4. Start Server
echo.
echo Starting FastAPI server...
echo ----------------------------------------
venv\Scripts\python -m uvicorn main:app --reload --port 8000
