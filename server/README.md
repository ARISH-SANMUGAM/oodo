# ERP Subscription System - Backend

Python FastAPI backend for the ERP Subscription Management System.

## Setup

### 1. Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE odoo_db;

# Exit psql
\q
```

### 2. Install Dependencies

```bash
cd server
pip install -r requirements.txt
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update with your PostgreSQL credentials:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/odoo_db
```

### 4. Initialize Database

```bash
python init_db.py
```

### 5. Run Server

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
server/
├── app/
│   ├── models/          # SQLAlchemy models
│   ├── routers/         # FastAPI route handlers
│   ├── database.py      # Database connection
│   ├── config.py        # Settings
│   └── auth.py          # Authentication utilities
├── main.py              # FastAPI application
├── init_db.py           # Database initialization
├── requirements.txt     # Python dependencies
└── .env                 # Environment variables
```
