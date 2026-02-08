import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/odoo_db")
engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    count = conn.execute(text("SELECT COUNT(*) FROM products")).scalar()
    print(f"Product count: {count}")
    
    rows = conn.execute(text("SELECT product_id, name FROM products")).fetchall()
    for row in rows:
        print(f"ID: {row[0]}, Name: {row[1]}")
