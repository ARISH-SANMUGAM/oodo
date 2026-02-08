import sys

print("Testing imports step by step...")

try:
    print("1. Importing config...")
    from app.config import settings
    print("   ✅ Config OK")
except Exception as e:
    print(f"   ❌ Config failed: {e}")
    sys.exit(1)

try:
    print("2. Importing database...")
    from app.database import Base, engine
    print("   ✅ Database module OK (no connection yet)")
except Exception as e:
    print(f"   ❌ Database import failed: {e}")
    sys.exit(1)

try:
    print("3. Importing models...")
    from app.models import user
    print("   ✅ User model OK")
except Exception as e:
    print(f"   ❌ Models failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

try:
    print("4. Importing auth router...")
    from app.routers import auth
    print("   ✅ Auth router OK")
except Exception as e:
    print(f"   ❌ Auth router failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n✅ ALL IMPORTS SUCCESSFUL - No database connection attempted!")
print("The server should start now.")
