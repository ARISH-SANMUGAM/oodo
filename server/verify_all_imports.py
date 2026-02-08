import sys
import os

modules = [
    'app.config',
    'app.database',
    'app.models.user',
    'app.models.product',
    'app.models.recurring_plan',
    'app.models.subscription',
    'app.models.invoice',
    'app.models.discount_tax',
    'app.models.quotation_template',
    'app.models',
    'app.auth',
    'app.routers.auth',
    'app.routers.products',
    'main'
]

for mod in modules:
    try:
        __import__(mod)
        print(f"✅ {mod} imported")
    except Exception as e:
        print(f"❌ {mod} failed: {e}")
        import traceback
        traceback.print_exc()
        # sys.exit(1) # Continue to find all errors
