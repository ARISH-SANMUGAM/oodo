@echo off
echo Checking if odoo_db database exists...
echo.

REM Set password environment variable
set PGPASSWORD=1234

REM Try different PostgreSQL paths
set PGPATH=C:\Program Files\PostgreSQL\18\bin
if not exist "%PGPATH%\psql.exe" set PGPATH=C:\Program Files\PostgreSQL\17\bin
if not exist "%PGPATH%\psql.exe" set PGPATH=C:\Program Files\PostgreSQL\16\bin
if not exist "%PGPATH%\psql.exe" set PGPATH=C:\Program Files\PostgreSQL\15\bin

if not exist "%PGPATH%\psql.exe" (
    echo ERROR: Could not find psql.exe
    echo Trying with Python instead...
    echo.
    venv\Scripts\python check_database.py
    pause
    exit /b
)

echo Using PostgreSQL at: %PGPATH%
echo Password: 1234 (auto-set)
echo.

echo Listing all databases...
"%PGPATH%\psql.exe" -U postgres -c "\l" 2>&1 | findstr odoo_db

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ Database 'odoo_db' EXISTS!
    echo.
    echo Checking tables in odoo_db...
    "%PGPATH%\psql.exe" -U postgres -d odoo_db -c "\dt"
    echo.
    echo Checking if tables have data...
    "%PGPATH%\psql.exe" -U postgres -d odoo_db -c "SELECT COUNT(*) as admin_count FROM admins;"
    "%PGPATH%\psql.exe" -U postgres -d odoo_db -c "SELECT COUNT(*) as user_count FROM users;"
    "%PGPATH%\psql.exe" -U postgres -d odoo_db -c "SELECT COUNT(*) as product_count FROM products;"
) else (
    echo.
    echo ❌ Database 'odoo_db' DOES NOT EXIST!
    echo.
    echo Creating database now...
    "%PGPATH%\psql.exe" -U postgres -c "CREATE DATABASE odoo_db;"
    
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Database created!
        echo.
        echo Running migrations to create tables...
        venv\Scripts\python migrate_v2.py
        
        if %ERRORLEVEL% EQU 0 (
            echo.
            echo ✅ ALL DONE! Database is ready.
        ) else (
            echo.
            echo ❌ Migration failed. Check error above.
        )
    ) else (
        echo ❌ Failed to create database. Check error above.
    )
)

REM Clear password
set PGPASSWORD=

pause
