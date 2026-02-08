# Login Issue Fix - Step by Step Guide

## Problem
You cannot log in with admin credentials on the frontend.

## Root Cause
The backend didn't have the `/auth/login` endpoint implemented.

## What I've Fixed

### 1. Created Authentication Router
- **File**: `server/app/routers/auth.py`
- **Endpoint**: `POST /api/v1/auth/login`  
- Implements OAuth2 password flow
- Returns JWT access token

### 2. Updated Main Application
- **File**: `server/main.py`
- Added the auth router to the application
- Endpoint now available at: `http://localhost:8000/api/v1/auth/login`

### 3. Fixed Database Configuration
- **File**: `server/app/database.py`
- Fixed os.getenv() bug
- Now correctly reads DATABASE_URL from environment

## How to Start the Backend

```bash
cd server

# 1. Install dependencies (if not done)
pip install -r requirements.txt

# 2. Install additional dependencies needed
pip install python-multipart python-jose[cryptography] passlib[bcrypt]

# 3. Initialize database tables
python init_db.py

# 4. Create admin user
python create_admin.py

# 5. Start the FastAPI server
uvicorn main:app --reload --port 8000
```

## How to Test Login

### Option 1: Using Selenium Test
```bash
# Install selenium if not installed
pip install selenium

# Run the test
python test_login.py
```

### Option 2: Manual Test
1. Start backend: `uvicorn main:app --reload --port 8000` (in server directory)
2. Start frontend: `npm run dev` (in client directory)
3. Navigate to: http://localhost:3000/login
4. Login with:
   - **Email**: admin@example.com
   - **Password**: Admin@123

### Option 3: Test with cURL
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin@example.com&password=Admin@123"
```

## Expected Response
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJh...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "name": "Admin User",
    "role": "admin"
  }
}
```

## Troubleshooting

### If you get "Database does not exist" error:
```bash
# Run the setup script
setup_database.bat
```

### If you get "Admin user not found" error:
```bash
cd server
python create_admin.py
```

### If backend won't start:
```bash
# Check if port 8000 is already in use
netstat -ano | findstr :8000

# Kill the process if needed
taskkill /PID <process_id> /F
```

### If frontend can't connect:
- Make sure backend is running on port 8000
- Check browser console for CORS errors
- Verify the API URL in `client/src/lib/api.ts`
