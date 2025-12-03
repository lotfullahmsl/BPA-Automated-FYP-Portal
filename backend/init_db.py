"""
Database initialization script for FYP Management System
Phase 0: Creates all tables and initial data

Run this script to create database tables:
    python init_db.py
"""
from app import create_app
from models.user import db, User, Student, Faculty, Coordinator
from utils.validators import hash_password
import sys

# Import Phase 1+ models to ensure they're registered
import models.proposal
import models.document
import models.defense
import models.supervision
import models.grade


def init_database():
    """Initialize database with tables and sample data"""
    app = create_app('development')
    
    with app.app_context():
        print("=" * 60)
        print("FYP MANAGEMENT SYSTEM - DATABASE INITIALIZATION")
        print("=" * 60)
        print()
        
        try:
            # Check which tables exist
            from sqlalchemy import inspect
            inspector = inspect(db.engine)
            existing_tables = inspector.get_table_names()
            
            print("📊 Checking existing tables...")
            if existing_tables:
                print(f"✅ Found {len(existing_tables)} existing tables:")
                for table in existing_tables:
                    print(f"   - {table}")
                print()
                
                print("⚠️  Options:")
                print("1. Create only missing tables (recommended)")
                print("2. Drop all and recreate (WARNING: deletes all data)")
                print("3. Cancel")
                choice = input("Enter choice (1/2/3): ").strip()
                
                if choice == '3':
                    print("❌ Database initialization cancelled")
                    return
                elif choice == '2':
                    print()
                    print("⚠️  WARNING: This will delete ALL data!")
                    confirm = input("Type 'DELETE' to confirm: ")
                    if confirm != 'DELETE':
                        print("❌ Cancelled")
                        return
                    print()
                    print("🗑️  Dropping all tables...")
                    db.drop_all()
                    print("✅ Tables dropped")
                    print()
                    print("📋 Creating all tables...")
                    db.create_all()
                    print("✅ All tables created")
                elif choice == '1':
                    print()
                    print("📋 Creating missing tables only...")
                    db.create_all()  # SQLAlchemy only creates tables that don't exist
                    print("✅ Missing tables created")
                else:
                    print("❌ Invalid choice")
                    return
            else:
                print("📋 No existing tables found. Creating all tables...")
                db.create_all()
                print("✅ All tables created")
            
            print()
            print("📊 Current database tables:")
            inspector = inspect(db.engine)
            all_tables = inspector.get_table_names()
            
            # Organize by phase
            phase0_tables = ['users', 'students', 'faculty', 'coordinators']
            phase1_tables = ['proposals', 'proposal_evaluations', 'proposal_comments', 
                           'documents', 'document_versions', 'plagiarism_reports']
            
            print("   Phase 0: Authentication")
            for table in phase0_tables:
                status = "✅" if table in all_tables else "❌"
                print(f"   {status} {table}")
            
            print("   Phase 1: Proposals & Documents")
            for table in phase1_tables:
                status = "✅" if table in all_tables else "❌"
                print(f"   {status} {table}")
            
            print()
            
            # Create sample data (only if not exists)
            print("📝 Checking sample data...")
            
            # Check if sample data already exists
            existing_coordinator = User.query.filter_by(email='tamim.khan@bahria.edu.pk').first()
            if existing_coordinator:
                print("   ✅ Sample data already exists (skipping)")
                print()
                print("=" * 60)
                print("DATABASE INITIALIZATION COMPLETE!")
                print("=" * 60)
                print()
                print("✅ Phase 0 and Phase 1 tables are ready!")
                print("✅ Sample data already exists from Phase 0")
                print()
                print("=" * 60)
                print("🚀 You can now start the server: python app.py")
                print("=" * 60)
                return
            
            # 1. Create Coordinator (Dr. Tamim Ahmad Khan)
            print("   Creating coordinator: Dr. Tamim Ahmad Khan...")
            coordinator_user = User(
                email='tamim.khan@bahria.edu.pk',
                password_hash=hash_password('Coordinator123'),
                first_name='Tamim',
                last_name='Ahmad Khan',
                role='coordinator',
                is_active=True
            )
            db.session.add(coordinator_user)
            db.session.flush()
            
            coordinator = Coordinator(
                user_id=coordinator_user.user_id,
                employee_id='EMP-COORD-001',
                department='Computer Science',
                assigned_semester='Fall2025'
            )
            db.session.add(coordinator)
            
            # 2. Create Faculty (Dr. Amna Tariq)
            print("   Creating faculty: Dr. Amna Tariq...")
            faculty_user = User(
                email='amna.tariq@bahria.edu.pk',
                password_hash=hash_password('Faculty123'),
                first_name='Amna',
                last_name='Tariq',
                role='supervisor',
                is_active=True
            )
            db.session.add(faculty_user)
            db.session.flush()
            
            faculty = Faculty(
                user_id=faculty_user.user_id,
                employee_id='EMP-FAC-001',
                designation='Assistant Professor',
                department='Computer Science',
                expertise_areas=['Artificial Intelligence', 'Machine Learning', 'Neural Networks', 'Computer Vision'],
                is_available_supervisor=True,
                max_supervision_load=5,
                current_supervision_count=0
            )
            db.session.add(faculty)
            
            # 3. Create Students (Ahmed, Sara, Hassan)
            print("   Creating student: Ahmed Khan...")
            ahmed_user = User(
                email='01-131-192-036@student.bahria.edu.pk',
                password_hash=hash_password('Ahmed123'),
                first_name='Ahmed',
                last_name='Khan',
                role='student',
                is_active=True
            )
            db.session.add(ahmed_user)
            db.session.flush()
            
            ahmed_student = Student(
                user_id=ahmed_user.user_id,
                registration_number='01-131-192-036',
                program='BS Software Engineering',
                semester=7,
                cgpa=3.2,
                registration_status='not_registered'
            )
            ahmed_student.check_eligibility()  # Should be eligible (CGPA 3.2 >= 2.5, Semester 7 >= 7)
            db.session.add(ahmed_student)
            
            print("   Creating student: Sara Malik...")
            sara_user = User(
                email='01-131-192-037@student.bahria.edu.pk',
                password_hash=hash_password('Sara123'),
                first_name='Sara',
                last_name='Malik',
                role='student',
                is_active=True
            )
            db.session.add(sara_user)
            db.session.flush()
            
            sara_student = Student(
                user_id=sara_user.user_id,
                registration_number='01-131-192-037',
                program='BS Software Engineering',
                semester=7,
                cgpa=3.5,
                registration_status='not_registered'
            )
            sara_student.check_eligibility()  # Should be eligible (CGPA 3.5 >= 2.5, Semester 7 >= 7)
            db.session.add(sara_student)
            
            print("   Creating student: Hassan Ali...")
            hassan_user = User(
                email='01-131-192-038@student.bahria.edu.pk',
                password_hash=hash_password('Hassan123'),
                first_name='Hassan',
                last_name='Ali',
                role='student',
                is_active=True
            )
            db.session.add(hassan_user)
            db.session.flush()
            
            hassan_student = Student(
                user_id=hassan_user.user_id,
                registration_number='01-131-192-038',
                program='BS Software Engineering',
                semester=7,
                cgpa=2.9,
                registration_status='not_registered'
            )
            hassan_student.check_eligibility()  # Should be eligible (CGPA 2.9 >= 2.5, Semester 7 >= 7)
            db.session.add(hassan_student)
            
            # Commit all changes
            db.session.commit()
            
            print("✅ Sample data created successfully")
            print()
            print("=" * 60)
            print("DATABASE INITIALIZATION COMPLETE!")
            print("=" * 60)
            print()
            print("📊 Sample Accounts Created:")
            print()
            print("1. COORDINATOR:")
            print("   Email: tamim.khan@bahria.edu.pk")
            print("   Password: Coordinator123")
            print("   Role: coordinator")
            print()
            print("2. FACULTY (Supervisor):")
            print("   Email: amna.tariq@bahria.edu.pk")
            print("   Password: Faculty123")
            print("   Role: supervisor")
            print("   Expertise: AI, Machine Learning, Neural Networks, Computer Vision")
            print()
            print("3. STUDENTS:")
            print("   a) Ahmed Khan")
            print("      Email: 01-131-192-036@student.bahria.edu.pk")
            print("      Password: Ahmed123")
            print("      CGPA: 3.2 | Semester: 7 | Eligible: ✅")
            print()
            print("   b) Sara Malik")
            print("      Email: 01-131-192-037@student.bahria.edu.pk")
            print("      Password: Sara123")
            print("      CGPA: 3.5 | Semester: 7 | Eligible: ✅")
            print()
            print("   c) Hassan Ali")
            print("      Email: 01-131-192-038@student.bahria.edu.pk")
            print("      Password: Hassan123")
            print("      CGPA: 2.9 | Semester: 7 | Eligible: ✅")
            print()
            print("=" * 60)
            print("✅ You can now start the server: python app.py")
            print("=" * 60)
            
        except Exception as e:
            db.session.rollback()
            print()
            print("=" * 60)
            print("❌ ERROR: Database initialization failed!")
            print("=" * 60)
            print(f"Error: {str(e)}")
            print()
            print("Troubleshooting:")
            print("1. Make sure MySQL is running")
            print("2. Check database credentials in .env file")
            print("3. Ensure database 'fyp_management' exists:")
            print("   CREATE DATABASE fyp_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")
            print()
            sys.exit(1)


if __name__ == '__main__':
    init_database()
