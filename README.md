# ODO HACKATHON - Project Structure

## 📁 Clean Project Organization

Your project is now organized into three separate folders:

```
D:\ODO HACKATHON\
├── client/          # Frontend (Next.js/React)
├── server/          # Backend (FastAPI/Python)
└── README.md        # This file
```

All backend files are now consolidated in the `server/` folder.

---

## 🚀 How to Run

### 1. Start Backend (Python/FastAPI)

```cmd
cd server
start_server.bat
```

**Or manually:**
```cmd
cd server
python init_db.py
uvicorn main:app --reload --port 8000
```

**Backend will run on:** http://localhost:8000

---

### 2. Start Frontend (Next.js)

Open a **new terminal** and run:

```cmd
cd client
npm run dev
```

**Frontend will run on:** http://localhost:3000

---

## 🔑 Login Credentials  for admin panel

**Email:** `superadmin@company.com`
**Password:** `admin123`
##user credentilas in the same field
**Email:** `karthik@gmail.com`
**Password:** `user123`
Or register a new user at: http://localhost:3000/signup

---

## 📂 Backend Files (in `server/` folder)

- `start_server.bat` - Start the backend server
- `setup_database.bat` - Create PostgreSQL database
- `init_db.py` - Initialize database tables
- `create_admin.py` - Create admin user
- `test_login.py` - Test login functionality
- `main.py` - FastAPI application entry point
- `requirements.txt` - Python dependencies
- `.env` - Environment configuration
- `app/` - Application code (models, routers, etc.)
- `docs/` - Documentation files

---

## 📂 Frontend Files (in `client/` folder)

- `package.json` - Node dependencies
- `src/` - React/Next.js source code
- `public/` - Static assets

---

## ✅ Quick Start Checklist

1. ✅ Ensure PostgreSQL is running
2. ✅ Backend: `cd server && start_server.bat`
3. ✅ Frontend: `cd client && npm run dev`
4. ✅ Open: http://localhost:3000
5. ✅ Login with: `admin@example.com` / `Admin@123`

---

## 📚 Documentation

All guides are in `server/docs/`:
- `ADMIN_CREDENTIALS.md` - Admin user info
- `AUTH_RESTORED_GUIDE.md` - Authentication setup
- `LOGIN_FIX_GUIDE.md` - Login troubleshooting

---

**You can now run frontend, backend, and server separately!**
