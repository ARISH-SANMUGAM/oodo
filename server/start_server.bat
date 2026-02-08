@echo off
echo ========================================
echo   Starting ODO HACKATHON Backend
echo ========================================
echo.
echo ⚠️  Running with REAL DATABASE AUTHENTICATION.
echo    Make sure PostgreSQL is running!
echo.
echo Initializing database tables...
python init_db.py
echo.
echo Starting FastAPI server on port 8000...
echo Press Ctrl+C to stop
echo.

uvicorn main:app --reload --port 8000
