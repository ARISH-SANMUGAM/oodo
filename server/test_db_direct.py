import sys
import psycopg2

print("Testing PostgreSQL connection...")
print("Database: odoo_db")
print("User: postgres")
print("Password: 1234")
print("Host: localhost")
print("Port: 5432")
print("-" * 50)

try:
    conn = psycopg2.connect(
        dbname="odoo_db",
        user="postgres",
        password="1234",
        host="localhost",
        port="5432",
        connect_timeout=5
    )
    print("✅ CONNECTION SUCCESSFUL!")
    conn.close()
except psycopg2.OperationalError as e:
    print(f"❌ CONNECTION FAILED:")
    print(f"Error: {e}")
    print("\nPossible issues:")
    print("1. Wrong password (current: 1234)")
    print("2. Database 'odoo_db' doesn't exist")
    print("3. PostgreSQL not accepting connections")
except Exception as e:
    print(f"❌ UNEXPECTED ERROR:")
    print(f"Error: {e}")
    sys.exit(1)
