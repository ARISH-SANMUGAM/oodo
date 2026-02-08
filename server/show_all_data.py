import os
from sqlalchemy import create_engine, inspect, text
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/odoo_db")

# Create engine
engine = create_engine(DATABASE_URL)

def show_all_data():
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    
    with engine.connect() as connection:
        for table in tables:
            print(f"\n{'='*20} TABLE: {table} {'='*20}")
            try:
                result = connection.execute(text(f"SELECT * FROM {table}"))
                columns = result.keys()
                rows = result.fetchall()
                
                if not rows:
                    print("[No data in this table]")
                    continue
                
                # Print header
                header = " | ".join(columns)
                print(header)
                print("-" * len(header))
                
                # Print rows
                for row in rows:
                    print(" | ".join(str(val) for val in row))
            except Exception as e:
                print(f"Error reading table {table}: {e}")

if __name__ == "__main__":
    show_all_data()
