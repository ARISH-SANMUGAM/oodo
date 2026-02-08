from app.database import SessionLocal
from app.models.product import Product, ProductType
from decimal import Decimal

def seed_products():
    db = SessionLocal()
    try:
        # Check if products already exist
        if db.query(Product).count() > 0:
            print("Products table already has data. Skipping seed.")
            return

        demo_products = [
            {
                "name": "Cloud GPU Rental",
                "type": ProductType.SERVICE,
                "sales_price": Decimal("100.00"),
                "cost_price": Decimal("50.00"),
                "duration_hours": 10,
                "tax": Decimal("18.00")
            },
            {
                "name": "Web Hosting - Premium",
                "type": ProductType.SERVICE,
                "sales_price": Decimal("29.99"),
                "cost_price": Decimal("10.00"),
                "duration_hours": 1,
                "tax": Decimal("5.40")
            },
            {
                "name": "Subscription Management System",
                "type": ProductType.GOODS,
                "sales_price": Decimal("499.00"),
                "cost_price": Decimal("200.00"),
                "duration_hours": 1,
                "tax": Decimal("89.82")
            }
        ]

        for p_data in demo_products:
            product = Product(**p_data)
            db.add(product)
        
        db.commit()
        print("✅ Demo products seeded successfully!")
    except Exception as e:
        print(f"❌ Error seeding products: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_products()
