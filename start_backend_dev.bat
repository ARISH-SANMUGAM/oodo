@echo off
echo ========================================
echo   Starting ODO HACKATHON Backend (DEV)
echo ========================================
echo.
echo ⚠️  WARNING: Authentication is BYPASSED!
echo    Any login credentials will be accepted.
echo    This is for DEVELOPMENT ONLY.
echo.
echo Starting FastAPI server on port 8000...
echo Press Ctrl+C to stop
echo.

cd server
python -m uvicorn main:app --reload --port 8000
