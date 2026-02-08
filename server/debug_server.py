import uvicorn
import traceback
import sys
import os

# Add server directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    print("Starting uvicorn...")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
except Exception as e:
    print(f"Error starting server: {e}")
    traceback.print_exc()
    with open("server_error.log", "w") as f:
        f.write(f"Error starting server: {e}\n")
        traceback.print_exc(file=f)
