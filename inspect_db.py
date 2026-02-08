import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/odoo_db")
engine = create_engine(DATABASE_URL)

def inspect_db():
    tables = ['admins', 'internal_users', 'users', 'products']
    
    with engine.connect() as conn:
        for table in tables:
            print(f"\n--- TABLE: {table} ---")
            try:
                result = conn.execute(text(f"SELECT * FROM {table}"))
                columns = result.keys()
                rows = result.fetchall()
                
                if not rows:
                    print("No data found.")
                    continue
                
                # Print header
                print(" | ".join(columns))
                print("-" * (len(" | ".join(columns))))
                
                for row in rows:
                    row_data = []
                    for col, val in zip(columns, row):
                        if 'password' in col.lower() or 'hash' in col.lower():
                            row_data.append('********')
                        else:
                            row_data.append(str(val))
                    print(" | ".join(row_data))
            except Exception as e:
                print(f"Error reading table {table}: {e}")

if __name__ == "__main__":
    inspect_db()
