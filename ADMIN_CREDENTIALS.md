# Admin Credentials

## Default Admin Account

**Email:** admin@example.com  
**Password:** Admin@123

---

## How to Create Admin User

1. First, initialize the database:
   ```bash
   cd server
   python init_db.py
   ```

2. Then create the admin user:
   ```bash
   python create_admin.py
   ```

---

## Important Notes

⚠️ **CHANGE THIS PASSWORD IN PRODUCTION!**

The default admin credentials are:
- Username/Email: `admin@example.com`
- Password: `Admin@123`

These credentials are defined in `server/create_admin.py` line 22-23.

---

## To Change Admin Password

Edit `server/create_admin.py` and modify line 23:
```python
password=get_password_hash("YourNewPassword"),
```

Then delete the admin user from the database and run `python create_admin.py` again.
