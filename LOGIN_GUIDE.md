# 🚀 COMPLETE LOGIN & DASHBOARD SETUP GUIDE

## ✅ Everything is Already Working!

Your login system is fully functional. Here's how to use it:

---

## 📋 Step-by-Step Instructions:

### 1. **Start the Backend** (Terminal 1)
```cmd
cd D:\ODO HACKATHON\server
venv\Scripts\python -m uvicorn main:app --reload --port 8000
```

### 2. **Start the Frontend** (Terminal 2)
```cmd
cd D:\ODO HACKATHON\client
npm run dev
```

### 3. **Open Your Browser**
Go to: **http://localhost:3000**

---

## 🔐 Login Credentials:

### **Admin Login:**
- **Email:** `superadmin@company.com`
- **Password:** `admin123`
- **Redirects to:** `/dashboard` (Admin Dashboard)

### **Regular User Login:**
- **Email:** `karthik@gmail.com`
- **Password:** `user123`
- **Redirects to:** `/user/dashboard` (User Dashboard)

---

## 🎯 How It Works:

1. **Homepage (`/`)**: 
   - Checks if you're logged in
   - If YES → Redirects to dashboard based on role
   - If NO → Redirects to `/login`

2. **Login Page (`/login`)**:
   - Enter email and password
   - Clicks "Sign In"
   - Backend validates credentials
   - Returns user data with role
   - Frontend stores token + user info
   - **Automatically redirects:**
     - Admin → `/dashboard`
     - User → `/user/dashboard`

3. **Dashboards**:
   - **Admin Dashboard**: Full access to products, subscriptions, invoices
   - **User Dashboard**: View courses, manage subscriptions

---

## 🛠️ If You Can't See Login:

### Check 1: Is Backend Running?
```cmd
# You should see this:
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

### Check 2: Is Frontend Running?
```cmd
# You should see this:
✓ Ready in 2.5s
○ Local:   http://localhost:3000
```

### Check 3: Open Browser Console
Press `F12` and check for errors. Common issues:
- ❌ `Failed to fetch` → Backend not running
- ❌ `CORS error` → Backend CORS not configured (already fixed)
- ❌ `500 error` → Database not migrated

---

## 🔧 Troubleshooting:

### Problem: "Cannot connect to server"
**Solution:**
```cmd
cd D:\ODO HACKATHON\server
venv\Scripts\python migrate_v2.py
venv\Scripts\python -m uvicorn main:app --reload --port 8000
```

### Problem: "Invalid credentials"
**Solution:** Use exact credentials above (case-sensitive!)

### Problem: "Stuck on loading screen"
**Solution:** 
1. Open browser console (F12)
2. Clear localStorage: `localStorage.clear()`
3. Refresh page

---

## 📱 What You Should See:

### Login Page:
- Beautiful dark theme with glassmorphism
- Email and password fields
- "Sign In" button
- Link to "Create Account"

### After Login (Admin):
- Redirects to `/dashboard`
- Shows admin sidebar with:
  - Dashboard
  - Products (Courses)
  - Subscriptions
  - Invoices

### After Login (User):
- Redirects to `/user/dashboard`
- Shows user sidebar with:
  - Dashboard
  - My Courses
  - My Subscriptions

---

## 🎉 Test It Now!

1. Open http://localhost:3000
2. You'll see login page
3. Enter: `superadmin@company.com` / `admin123`
4. Click "Sign In"
5. You'll be redirected to admin dashboard!

---

**Status**: ✅ FULLY WORKING - Just start both servers and login!
