"""
Complete Backend Verification Script
Tests all imports, database connectivity, and API endpoints
"""
import sys
import os

print("=" * 60)
print("BACKEND VERIFICATION TEST")
print("=" * 60)

# Test 1: Import all modules
print("\n[1/5] Testing Module Imports...")
modules_to_test = [
    'app.config',
    'app.database',
    'app.auth',
    'app.models.user',
    'app.models.product',
    'app.models.recurring_plan',
    'app.models.subscription',
    'app.models.invoice',
    'app.models.discount_tax',
    'app.models.quotation_template',
    'app.routers.auth',
    'app.routers.products',
    'main'
]

failed_imports = []
for module in modules_to_test:
    try:
        __import__(module)
        print(f"  ✅ {module}")
    except Exception as e:
        print(f"  ❌ {module}: {e}")
        failed_imports.append((module, str(e)))

if failed_imports:
    print(f"\n❌ {len(failed_imports)} modules failed to import!")
    for mod, err in failed_imports:
        print(f"   - {mod}: {err}")
    sys.exit(1)

print("✅ All modules imported successfully!")

# Test 2: Database Connection
print("\n[2/5] Testing Database Connection...")
try:
    from app.database import engine
    from sqlalchemy import text
    
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        print("  ✅ Database connection successful!")
except Exception as e:
    print(f"  ❌ Database connection failed: {e}")
    sys.exit(1)

# Test 3: Model Definitions
print("\n[3/5] Testing Model Definitions...")
try:
    from app.database import Base
    tables = Base.metadata.sorted_tables
    print(f"  ✅ Found {len(tables)} tables:")
    for table in tables:
        print(f"     - {table.name}")
except Exception as e:
    print(f"  ❌ Model validation failed: {e}")
    sys.exit(1)

# Test 4: FastAPI App
print("\n[4/5] Testing FastAPI Application...")
try:
    from main import app
    from fastapi.testclient import TestClient
    
    client = TestClient(app)
    
    # Test root endpoint
    response = client.get("/")
    assert response.status_code == 200
    print(f"  ✅ Root endpoint: {response.json()}")
    
    # Test health endpoint
    response = client.get("/health")
    assert response.status_code == 200
    print(f"  ✅ Health endpoint: {response.json()}")
    
except Exception as e:
    print(f"  ❌ FastAPI test failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# Test 5: API Routes
print("\n[5/5] Testing API Routes...")
try:
    routes = []
    for route in app.routes:
        if hasattr(route, 'path'):
            routes.append(f"{route.path}")
    
    print(f"  ✅ Found {len(routes)} routes:")
    for route in sorted(routes):
        print(f"     - {route}")
        
except Exception as e:
    print(f"  ❌ Route enumeration failed: {e}")

print("\n" + "=" * 60)
print("✅ ALL TESTS PASSED!")
print("=" * 60)
print("\nBackend is ready to run!")
print("Start with: venv\\Scripts\\python -m uvicorn main:app --reload --port 8000")
