import psycopg2
import json

print("Checking products in oodo_db...")
print("=" * 60)

try:
    conn = psycopg2.connect(
        dbname="oodo_db",
        user="postgres",
        password="1234",
        host="localhost",
        port="5432"
    )
    
    cur = conn.cursor()
    
    # Check if products table exists
    cur.execute("""
        SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'products'
        );
    """)
    
    table_exists = cur.fetchone()[0]
    
    if not table_exists:
        print("❌ Products table does NOT exist!")
        print("\nYou need to run: venv\\Scripts\\python migrate_v2.py")
    else:
        print("✅ Products table exists!\n")
        
        # Get all products
        cur.execute("""
            SELECT product_id, name, description, product_type, 
                   base_price, tax_amount, discount_amount, total_amount,
                   is_active, created_at
            FROM products
            ORDER BY product_id;
        """)
        
        products = cur.fetchall()
        
        if products:
            print(f"Found {len(products)} products:\n")
            for p in products:
                print(f"ID: {p[0]}")
                print(f"  Name: {p[1]}")
                print(f"  Description: {p[2]}")
                print(f"  Type: {p[3]}")
                print(f"  Price: ${p[4]}")
                print(f"  Tax: ${p[5]}")
                print(f"  Discount: ${p[6]}")
                print(f"  Total: ${p[7]}")
                print(f"  Active: {p[8]}")
                print(f"  Created: {p[9]}")
                print("-" * 60)
        else:
            print("⚠️  Products table is EMPTY!")
            print("\nRun: venv\\Scripts\\python migrate_v2.py")
    
    cur.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Error: {e}")
