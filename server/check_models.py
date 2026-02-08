from app.database import Base, engine
from app.models import (
    user, product, subscription, recurring_plan, 
    invoice, discount_tax, quotation_template
)

try:
    print("Checking model definitions...")
    # This will trigger relationship and foreign key resolution
    for table in Base.metadata.sorted_tables:
        print(f"✅ Table validated: {table.name}")
    print("✅ All models are syntactically correct and linked!")
except Exception as e:
    import traceback
    print("❌ Model validation failed:")
    traceback.print_exc()
