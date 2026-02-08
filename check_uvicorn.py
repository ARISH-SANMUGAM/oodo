try:
    import uvicorn
    print("Uvicorn is installed correctly.")
except ImportError:
    print("Error: Uvicorn module not found.")
    exit(1)
