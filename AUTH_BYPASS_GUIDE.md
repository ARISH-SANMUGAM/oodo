# Authentication Bypass - Quick Start Guide

## ⚠️ TEMPORARY SETUP - DEVELOPMENT ONLY

I've temporarily disabled authentication validation so you can view all modules without setting up the database.

## Quick Start

### 1. Start the Backend
```bash
# Option A: Using the batch script
start_backend_dev.bat

# Option B: Manual start
cd server
uvicorn main:app --reload --port 8000
```

### 2. Start the Frontend
```bash
cd client
npm run dev
```

### 3. Login or Register with ANY Credentials
- **Login**: http://localhost:3000/login
- **Register**: http://localhost:3000/signup
- Enter **ANY** details.
- Examples:
  - Email: `test@test.com` / Password: `anything`
  - Name: `Test User`

**Both Login and Signup will succeed!**

## What Changed

### Modified File: `server/app/routers/auth.py`
- ✅ Accepts ANY username/password for Login
- ✅ Accepts ANY details for Signup
- ✅ Always returns valid success responses
- ❌ No database validation
- ❌ No password checking

### Backup Created: `server/app/routers/auth_production.py.backup`
This contains the original authentication code with proper validation.

## To Restore Proper Authentication

When you're ready to enable real authentication:

1. **Set up the database:**
   ```bash
   cd server
   python init_db.py
   python create_admin.py
   ```

2. **Restore the production auth file:**
   ```bash
   # Replace auth.py with the backup
   copy server\app\routers\auth_production.py.backup server\app\routers\auth.py
   ```

3. **Restart the backend**

4. **Login with real credentials:**
   - Email: `admin@example.com`
   - Password: `Admin@123`

## API Endpoints

Now available with authentication bypass:

- **Login**: `POST http://localhost:8000/api/v1/auth/login`
- **Health Check**: `GET http://localhost:8000/health`
- **API Docs**: http://localhost:8000/docs

## Next Steps

Now you can:
1. ✅ Access the login page
2. ✅ Login with any credentials
3. ✅ View the dashboard and all modules
4. ✅ Test the frontend UI
5. ✅ Develop other features

When you need real authentication, follow the "Restore Proper Authentication" steps above.

---

**Remember:** This bypass is for development only. Never deploy this to production!
