import sys
import os

print(f"Python: {sys.version}")
print(f"CWD: {os.getcwd()}")
print(f"Sys Path: {sys.path}")

try:
    from app.config import settings
    print("✅ app.config imported")
except Exception as e:
    print(f"❌ app.config failed: {e}")

try:
    from app.models.user import User
    print("✅ app.models.user imported")
except Exception as e:
    print(f"❌ app.models.user failed: {e}")

try:
    from app.routers import auth
    print("✅ app.routers.auth imported")
except Exception as e:
    print(f"❌ app.routers.auth failed: {e}")

try:
    import bcrypt
    print("✅ bcrypt imported")
except Exception as e:
    print(f"❌ bcrypt failed: {e}")

try:
    import jwt
    print("✅ jose imported (as jwt)")
except Exception as e:
    print(f"❌ jose failed: {e}")
