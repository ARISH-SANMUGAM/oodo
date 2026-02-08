import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import bcrypt

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/oodo_db")
engine = create_engine(DATABASE_URL)

def hash_password(password: str):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def migrate():
    with engine.connect() as conn:
        print("Dropping old tables to recreate with new schema...")
        # Drop dependent tables first
        conn.execute(text("DROP TABLE IF EXISTS subscription_lines CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS variants CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS products CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS internal_users CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS admins CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS users CASCADE;"))
        conn.commit()

        print("Creating new tables...")
        
        # 1) PRODUCTS TABLE (Course-focused)
        conn.execute(text("""
            CREATE TABLE products (
                product_id BIGSERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                product_type VARCHAR(50) NOT NULL DEFAULT 'COURSE',
                base_price NUMERIC(10,2) NOT NULL,
                tax_amount NUMERIC(10,2) GENERATED ALWAYS AS (base_price * 0.18) STORED,
                discount_amount NUMERIC(10,2) DEFAULT 0,
                total_amount NUMERIC(10,2) GENERATED ALWAYS AS (base_price - COALESCE(discount_amount, 0) + (base_price * 0.18)) STORED,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 2) ADMINS TABLE
        conn.execute(text("""
            CREATE TABLE admins (
                admin_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(160) NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                role VARCHAR(30) NOT NULL DEFAULT 'ADMIN',
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP NOT NULL DEFAULT NOW()
            );
        """))

        # 3) INTERNAL USERS TABLE
        conn.execute(text("""
            CREATE TABLE internal_users (
                internal_user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(160) NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                department VARCHAR(80) NOT NULL,
                designation VARCHAR(80) NOT NULL,
                created_by_admin_id BIGINT NOT NULL REFERENCES admins(admin_id) ON DELETE RESTRICT,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP NOT NULL DEFAULT NOW()
            );
        """))

        # 4) PUBLIC USERS TABLE
        conn.execute(text("""
            CREATE TABLE users (
                user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(160) NOT NULL UNIQUE,
                phone VARCHAR(20),
                password_hash TEXT NOT NULL,
                is_verified BOOLEAN NOT NULL DEFAULT FALSE,
                is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
                created_at TIMESTAMP NOT NULL DEFAULT NOW()
            );
        """))
        conn.commit()

        print("Seeding data...")
        
        # Hashing passwords for seeds
        pwd_admin = hash_password("admin123")
        pwd_user = hash_password("user123")
        
        # Seed Admins
        conn.execute(text("""
            INSERT INTO admins (full_name, email, password_hash, role) 
            VALUES ('Super Admin', 'superadmin@company.com', :hash, 'SUPER_ADMIN'),
                   ('Admin One', 'admin1@company.com', :hash, 'ADMIN')
        """), {"hash": pwd_admin})

        # Seed Internal Users
        conn.execute(text("""
            INSERT INTO internal_users (full_name, email, password_hash, department, designation, created_by_admin_id)
            VALUES ('Ravi Kumar', 'ravi@company.com', :hash, 'Support', 'Executive', 1)
        """), {"hash": pwd_admin})

        # Seed Public Users
        conn.execute(text("""
            INSERT INTO users (full_name, email, phone, password_hash, is_verified)
            VALUES ('Karthik S', 'karthik@gmail.com', '9876543210', :hash, TRUE),
                   ('Divya R', 'divya@gmail.com', '9876501234', :hash, FALSE)
        """), {"hash": pwd_user})

        # Seed Courses (Products)
        conn.execute(text("""
            INSERT INTO products(name, description, product_type, base_price, discount_amount, is_active)
            VALUES 
                ('Python Programming Fundamentals', 'Learn Python from scratch with hands-on projects and real-world applications', 'COURSE', 49.99, 10.00, TRUE),
                ('Advanced Web Development with React', 'Master modern web development using React, Next.js, and TypeScript', 'COURSE', 99.99, 20.00, TRUE),
                ('Data Science & Machine Learning', 'Complete data science bootcamp covering Python, ML algorithms, and AI', 'COURSE', 149.99, 30.00, TRUE),
                ('Full Stack JavaScript Development', 'Build complete web applications using MERN stack (MongoDB, Express, React, Node)', 'COURSE', 129.99, 25.00, TRUE),
                ('Cloud Computing with AWS', 'Master AWS services including EC2, S3, Lambda, and deployment strategies', 'COURSE', 89.99, 15.00, TRUE),
                ('Mobile App Development with Flutter', 'Create cross-platform mobile apps for iOS and Android using Flutter', 'COURSE', 79.99, 0.00, TRUE),
                ('DevOps Engineering Essentials', 'Learn Docker, Kubernetes, CI/CD pipelines, and infrastructure automation', 'COURSE', 119.99, 20.00, TRUE),
                ('Cybersecurity Fundamentals', 'Understand security principles, ethical hacking, and network protection', 'COURSE', 69.99, 10.00, TRUE),
                ('UI/UX Design Masterclass', 'Design beautiful and user-friendly interfaces using Figma and design principles', 'COURSE', 59.99, 5.00, TRUE),
                ('Blockchain & Cryptocurrency Development', 'Build decentralized applications and understand blockchain technology', 'COURSE', 139.99, 25.00, TRUE)
        """))

        
        conn.commit()
        print("✅ Migration and Seeding successful!")

if __name__ == "__main__":
    migrate()
