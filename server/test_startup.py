import sys
from fastapi.testclient import TestClient

try:
    from main import app
    client = TestClient(app)
    response = client.get("/")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    print("✅ Backend startup successful!")
except Exception as e:
    import traceback
    print("❌ Backend failed to start:")
    traceback.print_exc()
    sys.exit(1)
