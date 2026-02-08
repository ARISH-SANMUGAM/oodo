from app.database import engine
from sqlalchemy import inspect
try:
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print("TABLES_START")
    for table in tables:
        print(table)
    print("TABLES_END")
except Exception as e:
    print(f"ERROR: {e}")
