@echo off
echo ============================================
echo   Creating PostgreSQL Database: odoo_db
echo ============================================
echo.

REM Find PostgreSQL installation
set PGPATH=C:\Program Files\PostgreSQL\18\bin
if not exist "%PGPATH%\psql.exe" (
    set PGPATH=C:\Program Files\PostgreSQL\17\bin
)
if not exist "%PGPATH%\psql.exe" (
    set PGPATH=C:\Program Files\PostgreSQL\16\bin
)
if not exist "%PGPATH%\psql.exe" (
    set PGPATH=C:\Program Files\PostgreSQL\15\bin
)

echo Using PostgreSQL at: %PGPATH%
echo.

REM Create database
echo Creating database 'odoo_db'...
"%PGPATH%\psql.exe" -U postgres -c "CREATE DATABASE odoo_db;"

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ Database created successfully!
    echo.
    echo Now running migrations...
    cd /d "%~dp0"
    venv\Scripts\python migrate_v2.py
    
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo ✅ All done! Database is ready.
        echo.
        echo You can now start the server with:
        echo venv\Scripts\python -m uvicorn main:app --reload --port 8000
    ) else (
        echo.
        echo ❌ Migration failed. Check the error above.
    )
) else (
    echo.
    echo ❌ Failed to create database.
    echo.
    echo Please run this command manually:
    echo psql -U postgres -c "CREATE DATABASE odoo_db;"
)

pause
