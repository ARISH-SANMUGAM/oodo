@echo off
echo Creating PostgreSQL database...

REM Set PostgreSQL password as environment variable
set PGPASSWORD=1234

REM Check if database exists
psql -U postgres -h localhost -lqt | findstr odoo_db > nul

if %errorlevel% equ 0 (
    echo Database 'odoo_db' already exists
) else (
    echo Creating database 'odoo_db'...
    psql -U postgres -h localhost -c "CREATE DATABASE odoo_db;"
    if %errorlevel% equ 0 (
        echo ✅ Database created successfully
    ) else (
        echo ❌ Failed to create database
    )
)

REM Clear password
set PGPASSWORD=

echo.
echo Testing connection to odoo_db...
set PGPASSWORD=1234
psql -U postgres -h localhost -d odoo_db -c "SELECT version();"
set PGPASSWORD=

pause
