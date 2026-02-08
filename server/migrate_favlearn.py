import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import bcrypt
from datetime import datetime

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/oodo_db")
engine = create_engine(DATABASE_URL)

def hash_password(password: str):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def migrate():
    with engine.connect() as conn:
        print(f"🚀 Starting FavLearn Database Migration using URL: {DATABASE_URL.replace(DATABASE_URL.split(':')[2].split('@')[0], '****')}")
        
        # Drop existing tables in correct order
        print("Dropping old tables...")
        conn.execute(text("DROP TABLE IF EXISTS invoice_items CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS invoices CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS order_items CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS orders CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS billing_profiles CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS enrollments CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS course_modules CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS course_lessons CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS cart_items CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS subscription_lines CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS variants CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS products CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS internal_users CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS admins CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS users CASCADE;"))
        conn.commit()

        print("✨ Creating new schema...")
        
        # 1) ADMINS TABLE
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

        # 2) INTERNAL USERS TABLE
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

        # 3) PUBLIC USERS TABLE (Enhanced for e-learning)
        conn.execute(text("""
            CREATE TABLE users (
                user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                email VARCHAR(160) NOT NULL UNIQUE,
                phone VARCHAR(20),
                password_hash TEXT NOT NULL,
                is_verified BOOLEAN NOT NULL DEFAULT FALSE,
                is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
                avatar_url TEXT,
                bio TEXT,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
            );
        """))

        # 4) PRODUCTS TABLE (Courses with enhanced metadata)
        conn.execute(text("""
            CREATE TABLE products (
                product_id BIGSERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                description TEXT,
                long_description TEXT,
                product_type VARCHAR(50) NOT NULL DEFAULT 'COURSE',
                category VARCHAR(100) NOT NULL DEFAULT 'Development',
                level VARCHAR(50) NOT NULL DEFAULT 'Beginner',
                instructor_name VARCHAR(120),
                instructor_bio TEXT,
                instructor_avatar TEXT,
                duration_hours NUMERIC(5,1) DEFAULT 0,
                student_count INTEGER DEFAULT 0,
                rating NUMERIC(3,2) DEFAULT 0.0,
                review_count INTEGER DEFAULT 0,
                thumbnail_url TEXT,
                preview_video_url TEXT,
                base_price NUMERIC(10,2) NOT NULL,
                mrp NUMERIC(10,2),
                discount_amount NUMERIC(10,2) DEFAULT 0,
                tax_amount NUMERIC(10,2) GENERATED ALWAYS AS (base_price * 0.18) STORED,
                total_amount NUMERIC(10,2) GENERATED ALWAYS AS (base_price - COALESCE(discount_amount, 0) + (base_price * 0.18)) STORED,
                is_active BOOLEAN DEFAULT TRUE,
                is_featured BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 5) COURSE MODULES TABLE
        conn.execute(text("""
            CREATE TABLE course_modules (
                module_id BIGSERIAL PRIMARY KEY,
                product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                order_index INTEGER NOT NULL,
                duration_minutes INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 6) COURSE LESSONS TABLE
        conn.execute(text("""
            CREATE TABLE course_lessons (
                lesson_id BIGSERIAL PRIMARY KEY,
                module_id BIGINT NOT NULL REFERENCES course_modules(module_id) ON DELETE CASCADE,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                video_url TEXT,
                duration_minutes INTEGER DEFAULT 0,
                order_index INTEGER NOT NULL,
                is_preview BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 7) CART ITEMS TABLE
        conn.execute(text("""
            CREATE TABLE cart_items (
                cart_item_id BIGSERIAL PRIMARY KEY,
                user_id BIGINT REFERENCES users(user_id) ON DELETE CASCADE,
                session_id VARCHAR(255),
                product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
                added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, product_id),
                UNIQUE(session_id, product_id)
            );
        """))

        # 8) BILLING PROFILES TABLE (Snapshot for invoices)
        conn.execute(text("""
            CREATE TABLE billing_profiles (
                billing_profile_id BIGSERIAL PRIMARY KEY,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                full_name VARCHAR(120) NOT NULL,
                company_name VARCHAR(200),
                email VARCHAR(160) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                address TEXT NOT NULL,
                city VARCHAR(100) NOT NULL,
                state VARCHAR(100) NOT NULL,
                pin_code VARCHAR(20) NOT NULL,
                country VARCHAR(100) NOT NULL DEFAULT 'India',
                gstin VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 9) ORDERS TABLE
        conn.execute(text("""
            CREATE TABLE orders (
                order_id BIGSERIAL PRIMARY KEY,
                order_number VARCHAR(50) UNIQUE NOT NULL,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
                billing_profile_id BIGINT NOT NULL REFERENCES billing_profiles(billing_profile_id),
                subtotal NUMERIC(10,2) NOT NULL,
                tax_amount NUMERIC(10,2) NOT NULL,
                total_amount NUMERIC(10,2) NOT NULL,
                payment_method VARCHAR(50) NOT NULL,
                payment_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
                transaction_id VARCHAR(255),
                order_status VARCHAR(50) NOT NULL DEFAULT 'COMPLETED',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 10) ORDER ITEMS TABLE
        conn.execute(text("""
            CREATE TABLE order_items (
                order_item_id BIGSERIAL PRIMARY KEY,
                order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
                product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
                product_name VARCHAR(255) NOT NULL,
                price NUMERIC(10,2) NOT NULL,
                quantity INTEGER NOT NULL DEFAULT 1,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 11) INVOICES TABLE
        conn.execute(text("""
            CREATE TABLE invoices (
                invoice_id BIGSERIAL PRIMARY KEY,
                invoice_number VARCHAR(50) UNIQUE NOT NULL,
                order_id BIGINT NOT NULL REFERENCES orders(order_id) ON DELETE RESTRICT,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
                billing_profile_id BIGINT NOT NULL REFERENCES billing_profiles(billing_profile_id),
                subtotal NUMERIC(10,2) NOT NULL,
                tax_amount NUMERIC(10,2) NOT NULL,
                total_amount NUMERIC(10,2) NOT NULL,
                invoice_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                due_date TIMESTAMP,
                status VARCHAR(50) NOT NULL DEFAULT 'PAID',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 12) INVOICE ITEMS TABLE
        conn.execute(text("""
            CREATE TABLE invoice_items (
                invoice_item_id BIGSERIAL PRIMARY KEY,
                invoice_id BIGINT NOT NULL REFERENCES invoices(invoice_id) ON DELETE CASCADE,
                product_name VARCHAR(255) NOT NULL,
                description TEXT,
                quantity INTEGER NOT NULL DEFAULT 1,
                unit_price NUMERIC(10,2) NOT NULL,
                amount NUMERIC(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))

        # 13) ENROLLMENTS TABLE (User course access)
        conn.execute(text("""
            CREATE TABLE enrollments (
                enrollment_id BIGSERIAL PRIMARY KEY,
                user_id BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
                product_id BIGINT NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
                order_id BIGINT REFERENCES orders(order_id) ON DELETE SET NULL,
                progress_percentage NUMERIC(5,2) DEFAULT 0.0,
                completed_lessons INTEGER DEFAULT 0,
                total_lessons INTEGER DEFAULT 0,
                last_accessed_at TIMESTAMP,
                enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                completed_at TIMESTAMP,
                valid_until TIMESTAMP,
                UNIQUE(user_id, product_id)
            );
        """))

        conn.commit()

        print("📚 Seeding data...")
        
        # Hash passwords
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
                   ('Divya R', 'divya@gmail.com', '9876501234', :hash, TRUE),
                   ('Arjun Mehta', 'arjun@gmail.com', '9876501235', :hash, TRUE)
        """), {"hash": pwd_user})

        # Seed Courses with rich metadata
        conn.execute(text("""
            INSERT INTO products(
                name, description, long_description, category, level, 
                instructor_name, instructor_bio, duration_hours, student_count, rating, review_count,
                base_price, mrp, discount_amount, is_active, is_featured
            )
            VALUES 
                (
                    'Complete Web Development Bootcamp 2024',
                    'Master full-stack web development from scratch with hands-on projects',
                    'This comprehensive bootcamp covers HTML, CSS, JavaScript, React, Node.js, MongoDB, and deployment. Build 15+ real-world projects including e-commerce sites, social networks, and SaaS applications.',
                    'Development', 'Beginner',
                    'Dr. Angela Yu', 'Former lead developer at Apple, teaching coding to 3M+ students worldwide', 
                    52.5, 45230, 4.8, 12450,
                    3999.00, 5999.00, 2000.00, TRUE, TRUE
                ),
                (
                    'Advanced React & Next.js Masterclass',
                    'Build production-ready React applications with Next.js, TypeScript, and modern tools',
                    'Deep dive into React 18 features, Server Components, App Router, authentication, payments, and deployment. Master state management with Zustand and React Query.',
                    'Development', 'Advanced',
                    'Maximilian Schwarzmüller', 'Senior web developer and instructor with 15+ years experience',
                    38.0, 28340, 4.9, 8920,
                    4999.00, 7999.00, 3000.00, TRUE, TRUE
                ),
                (
                    'Data Science & Machine Learning A-Z',
                    'Complete data science bootcamp covering Python, ML algorithms, and AI',
                    'Learn Python for data science, NumPy, Pandas, Matplotlib, Scikit-learn, TensorFlow, and deploy ML models. Includes 20+ real-world projects.',
                    'Data Science', 'Intermediate',
                    'Jose Portilla', 'Head of Data Science at Pierian Training',
                    65.0, 67890, 4.7, 18230,
                    5999.00, 9999.00, 4000.00, TRUE, TRUE
                ),
                (
                    'UI/UX Design Masterclass - Figma to Code',
                    'Design beautiful interfaces and convert them to production-ready code',
                    'Master design principles, Figma, prototyping, user research, and implement designs using Tailwind CSS and modern frameworks.',
                    'Design', 'Beginner',
                    'Zander Whitehurst', 'Lead designer at top tech companies, 10+ years experience',
                    42.0, 34120, 4.8, 9340,
                    2999.00, 4999.00, 2000.00, TRUE, FALSE
                ),
                (
                    'Python Programming - Zero to Hero',
                    'Learn Python from absolute basics to advanced concepts with 100+ exercises',
                    'Complete Python course covering fundamentals, OOP, file handling, APIs, web scraping, automation, and building real applications.',
                    'Development', 'Beginner',
                    'Colt Steele', 'Award-winning instructor and full-stack developer',
                    48.0, 89450, 4.9, 24560,
                    1999.00, 3999.00, 2000.00, TRUE, TRUE
                ),
                (
                    'Full Stack JavaScript - MERN Bootcamp',
                    'Build complete web applications using MongoDB, Express, React, and Node.js',
                    'Master the MERN stack with authentication, real-time features, payment integration, and cloud deployment. Build 5 production apps.',
                    'Development', 'Intermediate',
                    'Brad Traversy', 'Full-stack developer and founder of Traversy Media',
                    55.0, 42300, 4.8, 11200,
                    4499.00, 6999.00, 2500.00, TRUE, FALSE
                ),
                (
                    'Cloud Computing with AWS - Complete Guide',
                    'Master AWS services and become a certified cloud practitioner',
                    'Learn EC2, S3, Lambda, RDS, DynamoDB, CloudFormation, and deploy scalable applications. Includes certification prep.',
                    'Cloud & DevOps', 'Intermediate',
                    'Stephane Maarek', 'AWS Certified Solutions Architect and instructor',
                    45.0, 38920, 4.7, 10450,
                    3999.00, 5999.00, 2000.00, TRUE, FALSE
                ),
                (
                    'Mobile App Development with Flutter',
                    'Create beautiful cross-platform apps for iOS and Android',
                    'Master Flutter and Dart, build responsive UIs, integrate APIs, implement state management, and publish to app stores.',
                    'Mobile Development', 'Beginner',
                    'Angela Yu', 'Lead iOS developer and app development instructor',
                    40.0, 29340, 4.8, 7890,
                    3499.00, 5499.00, 2000.00, TRUE, FALSE
                ),
                (
                    'DevOps Engineering - Docker to Kubernetes',
                    'Learn containerization, orchestration, and CI/CD pipelines',
                    'Master Docker, Kubernetes, Jenkins, GitLab CI, Terraform, and build automated deployment pipelines for production.',
                    'Cloud & DevOps', 'Advanced',
                    'Mumshad Mannambeth', 'DevOps architect and Kubernetes expert',
                    50.0, 25670, 4.9, 6780,
                    4999.00, 7999.00, 3000.00, TRUE, FALSE
                ),
                (
                    'Digital Marketing Mastery 2024',
                    'Complete digital marketing course covering SEO, ads, social media, and analytics',
                    'Learn SEO, Google Ads, Facebook Ads, content marketing, email marketing, and analytics. Grow any business online.',
                    'Marketing', 'Beginner',
                    'Neil Patel', 'Digital marketing expert and entrepreneur',
                    35.0, 52340, 4.6, 14230,
                    2499.00, 3999.00, 1500.00, TRUE, FALSE
                ),
                (
                    'Cybersecurity & Ethical Hacking',
                    'Learn penetration testing, network security, and ethical hacking',
                    'Master security fundamentals, Kali Linux, penetration testing, vulnerability assessment, and become a certified ethical hacker.',
                    'Security', 'Intermediate',
                    'Zaid Sabih', 'Cybersecurity expert and penetration tester',
                    60.0, 31240, 4.7, 8450,
                    5499.00, 8999.00, 3500.00, TRUE, FALSE
                ),
                (
                    'Blockchain & Cryptocurrency Development',
                    'Build decentralized applications and smart contracts',
                    'Learn blockchain fundamentals, Solidity, Ethereum, Web3.js, and build DApps, NFT marketplaces, and DeFi applications.',
                    'Blockchain', 'Advanced',
                    'Ivan on Tech', 'Blockchain developer and crypto educator',
                    48.0, 18920, 4.8, 5230,
                    6999.00, 9999.00, 3000.00, TRUE, FALSE
                )
        """))

        # Seed some course modules and lessons for first course
        conn.execute(text("""
            INSERT INTO course_modules (product_id, title, description, order_index, duration_minutes)
            VALUES 
                (1, 'Introduction to Web Development', 'Get started with the fundamentals of web development', 1, 180),
                (1, 'HTML & CSS Mastery', 'Build beautiful responsive websites', 2, 420),
                (1, 'JavaScript Fundamentals', 'Learn the programming language of the web', 3, 540),
                (1, 'React.js Complete Guide', 'Build modern single-page applications', 4, 720),
                (1, 'Backend with Node.js', 'Create powerful server-side applications', 5, 600),
                (1, 'Database & MongoDB', 'Store and manage data effectively', 6, 360),
                (1, 'Deployment & Production', 'Launch your applications to the world', 7, 240)
        """))

        conn.execute(text("""
            INSERT INTO course_lessons (module_id, title, description, duration_minutes, order_index, is_preview)
            VALUES 
                (1, 'Welcome to the Course', 'Course overview and what you will learn', 15, 1, TRUE),
                (1, 'Setting Up Your Development Environment', 'Install VS Code, Node.js, and essential tools', 30, 2, TRUE),
                (1, 'How the Web Works', 'Understanding clients, servers, and HTTP', 25, 3, FALSE),
                (1, 'Your First Web Page', 'Create and run your first HTML page', 35, 4, FALSE),
                (2, 'HTML Fundamentals', 'Tags, elements, and document structure', 45, 1, FALSE),
                (2, 'CSS Styling Basics', 'Colors, fonts, and layout fundamentals', 60, 2, FALSE),
                (2, 'Flexbox & Grid', 'Modern CSS layout techniques', 75, 3, FALSE),
                (2, 'Responsive Design', 'Make your sites work on all devices', 90, 4, FALSE)
        """))

        conn.commit()
        print("✅ FavLearn Migration Complete!")
        print("📊 Database ready with:")
        print("   - 3 Users (karthik@gmail.com, divya@gmail.com, arjun@gmail.com)")
        print("   - 12 Premium Courses")
        print("   - Complete billing & invoice system")
        print("   - Shopping cart & enrollment tracking")
        print("\n🔐 Login credentials:")
        print("   User: karthik@gmail.com / user123")
        print("   Admin: superadmin@company.com / admin123")

if __name__ == "__main__":
    try:
        migrate()
    except Exception as e:
        print(f"❌ Migration Failed: {e}")
        # Write to file for debugging if stdout is hidden
        with open("migration_error.log", "w") as f:
            f.write(f"Migration Failed: {e}\nConnection String: {DATABASE_URL}")
        raise
