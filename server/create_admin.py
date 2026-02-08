from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.user import Admin
from app.auth import get_password_hash

def create_admin_user():
    db: Session = SessionLocal()
    try:
        # Check if admin exists
        existing_admin = db.query(Admin).filter(Admin.email == "superadmin@company.com").first()
        if existing_admin:
            print("Super Admin already exists!")
            return
        
        # Create admin user
        admin_user = Admin(
            full_name="Super Admin",
            email="superadmin@company.com",
            password_hash=get_password_hash("admin123"),
            role="SUPER_ADMIN",
            is_active=True
        )
        
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        
        print("✅ Super Admin created successfully!")
        print(f"  Email: {admin_user.email}")
        print(f"  Password: admin123")
    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_admin_user()
