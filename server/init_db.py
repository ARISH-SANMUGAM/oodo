"""
Initialize the database by creating all tables based on SQLAlchemy models.
"""
from app.database import engine, Base
from app.models import (
    user, subscription, product, recurring_plan, 
    invoice, discount_tax, quotation_template
)

def init_db():
    """Create all database tables"""
    try:
        print("Creating database tables...")
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully!")
    except Exception as e:
        print(f"❌ Error creating tables: {e}")

if __name__ == "__main__":
    init_db()
