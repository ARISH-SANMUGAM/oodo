import psycopg2
import sys

print("Checking PostgreSQL databases...")
print("-" * 50)

try:
    # Connect to default postgres database
    conn = psycopg2.connect(
        dbname="postgres",
        user="postgres",
        password="1234",
        host="localhost",
        port="5432"
    )
    
    cur = conn.cursor()
    
    # List all databases
    cur.execute("SELECT datname FROM pg_database WHERE datistemplate = false;")
    databases = cur.fetchall()
    
    print("Available databases:")
    for db in databases:
        print(f"  - {db[0]}")
    
    # Check if odoo_db exists
    db_names = [db[0] for db in databases]
    
    if 'odoo_db' in db_names:
        print("\n✅ Database 'odoo_db' EXISTS!")
        
        # Check tables in odoo_db
        conn.close()
        conn = psycopg2.connect(
            dbname="odoo_db",
            user="postgres",
            password="1234",
            host="localhost",
            port="5432"
        )
        cur = conn.cursor()
        
        cur.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name;
        """)
        tables = cur.fetchall()
        
        if tables:
            print(f"\nTables in odoo_db ({len(tables)} total):")
            for table in tables:
                print(f"  - {table[0]}")
        else:
            print("\n⚠️  Database exists but has NO TABLES!")
            print("You need to run: venv\\Scripts\\python migrate_v2.py")
    else:
        print("\n❌ Database 'odoo_db' DOES NOT EXIST!")
        print("\nCreate it with:")
        print('  psql -U postgres -c "CREATE DATABASE odoo_db;"')
        print("OR run: CREATE_DATABASE.bat")
    
    cur.close()
    conn.close()
    
except psycopg2.OperationalError as e:
    print(f"\n❌ Connection failed: {e}")
    print("\nPossible issues:")
    print("  1. Wrong password (currently using: 1234)")
    print("  2. PostgreSQL not running")
    sys.exit(1)
except Exception as e:
    print(f"\n❌ Error: {e}")
    sys.exit(1)
