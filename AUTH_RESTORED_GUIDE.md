# Real Authentication Setup

## ✅ Database Authentication Restored

I have successfully connected the application to your PostgreSQL database.

### What works now:
1. **Signup**: Creates a real user record in the `users` table with a securely hashed password.
2. **Login**: Verifies credentials against the database.
3. **Database**: All data is persistent.

### How to Run

1. **Start the Backend**:
   Double-click `start_backend.bat` or run:
   ```cmd
   d:\ODO HACKATHON\start_backend.bat
   ```
   *This automatically initializes the database tables if they don't exist.*

2. **Start the Frontend**:
   ```cmd
   cd client
   npm run dev
   ```

3. **Test It**:
   - Go to http://localhost:3000/signup
   - Register a new user (e.g., specific email/name).
   - You should be redirected to Login.
   - Login with the exact credentials you just created.

### ✅ Use These Dummy Credentials Now

I have added this user to your database:

| Email | Password | Role |
| :--- | :--- | :--- |
| **admin@example.com** | **Admin@123** | **Admin** |

You can use these to **Login immediately** at http://localhost:3000/login.

### Creating more users
You can also freely register new users at http://localhost:3000/signup. They will be saved to the database.

The "Registration failed" error should be gone now, provided your PostgreSQL server is running and the password in `.env` (`1234`) is correct.
