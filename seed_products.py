import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/odoo_db")
engine = create_engine(DATABASE_URL)

def seed_products():
    courses = [
        {
            "name": "Complete Web Development Bootcamp",
            "category": "Web Development",
            "duration_hours": 40.00,
            "original_price": 15999.00,
            "unit_price": 3999.00
        },
        {
            "name": "UI/UX Design Masterclass",
            "category": "Design",
            "duration_hours": 30.00,
            "original_price": 11999.00,
            "unit_price": 2999.00
        },
        {
            "name": "Digital Marketing Complete Course",
            "category": "Business",
            "duration_hours": 25.00,
            "original_price": 13999.00,
            "unit_price": 3499.00
        },
        {
            "name": "Python for Data Science & Machine Learning",
            "category": "Data Science",
            "duration_hours": 45.00,
            "original_price": 17999.00,
            "unit_price": 4499.00
        },
        {
            "name": "React & Next.js - The Complete Guide",
            "category": "Web Development",
            "duration_hours": 35.00,
            "original_price": 19999.00,
            "unit_price": 4999.00
        },
        {
            "name": "iOS App Development with Swift",
            "category": "Mobile Development",
            "duration_hours": 50.00,
            "original_price": 15999.00,
            "unit_price": 3999.00
        },
        {
            "name": "Project Management Professional (PMP)",
            "category": "Business",
            "duration_hours": 35.00,
            "original_price": 21999.00,
            "unit_price": 5499.00
        },
        {
            "name": "Social Media Marketing Mastery",
            "category": "Marketing",
            "duration_hours": 20.00,
            "original_price": 7999.00,
            "unit_price": 1999.00
        },
        {
            "name": "SQL & Database Design Masterclass",
            "category": "Data Science",
            "duration_hours": 30.00,
            "original_price": 13999.00,
            "unit_price": 3499.00
        }
    ]

    with engine.connect() as conn:
        print("Cleaning up products table...")
        conn.execute(text("TRUNCATE TABLE products RESTART IDENTITY CASCADE"))
        
        print("Seeding new course data from courses.html...")
        for course in courses:
            conn.execute(text("""
                INSERT INTO products (name, category, duration_hours, original_price, unit_price)
                VALUES (:name, :category, :duration_hours, :original_price, :unit_price)
            """), course)
        
        conn.commit()
        print("✅ Successfully imported 9 courses into the database.")

if __name__ == "__main__":
    seed_products()
