from app.database import SessionLocal
from app.models.product import Product

db = SessionLocal()
products = db.query(Product).all()
print(f"Total products found: {len(products)}")
for p in products:
    print(f"ID: {p.id}, Name: {p.name}, Price: {p.sales_price}")
db.close()
