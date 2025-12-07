"""
Reset Database and Setup All Users
Clears existing data and creates fresh users for testing

Run: python reset_and_setup_users.py
"""
from app import create_app
from models.user import db, User, Student, Faculty, Coordinator
from models.proposal import Proposal, ProposalEvaluation
from models.document import Document

# Colors
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

def print_success(message):
    print(f"{GREEN}✅ {message}{RESET}")

def print_error(message):
    print(f"{RED}❌ {message}{RESET}")

def print_info(message):
    print(f"{YELLOW}ℹ️  {message}{RESET}")

def print_header(message):
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}{message}{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")

def create_tables():
    """Create all database tables"""
    print_header("CREATING TABLES")
    
    try:
        db.create_all()
        print_success("All tables created successfully")
        return True
    except Exception as e:
        print_error(f"Failed to create tables: {str(e)}")
        return False

def clear_database():
    """Clear all data from database"""
    print_header("CLEARING DATABASE")
    
    try:
        # Delete in correct order (foreign keys)
        # Use raw SQL to avoid errors if tables don't exist
        try:
            ProposalEvaluation.query.delete()
            print_info("Cleared proposal evaluations")
        except:
            print_info("Skipped proposal evaluations (table doesn't exist)")
        
        try:
            Document.query.delete()
            print_info("Cleared documents")
        except:
            print_info("Skipped documents (table doesn't exist)")
        
        try:
            Proposal.query.delete()
            print_info("Cleared proposals")
        except:
            print_info("Skipped proposals (table doesn't exist)")
        
        try:
            Student.query.delete()
            print_info("Cleared students")
        except:
            print_info("Skipped students (table doesn't exist)")
        
        try:
            Faculty.query.delete()
            print_info("Cleared faculty")
        except:
            print_info("Skipped faculty (table doesn't exist)")
        
        try:
            Coordinator.query.delete()
            print_info("Cleared coordinators")
        except:
            print_info("Skipped coordinators (table doesn't exist)")
        
        try:
            User.query.delete()
            print_info("Cleared users")
        except:
            print_info("Skipped users (table doesn't exist)")
        
        db.session.commit()
        print_success("Database cleared successfully")
        return True
    except Exception as e:
        db.session.rollback()
        print_error(f"Failed to clear database: {str(e)}")
        return False

def create_users():
    """Create all test users"""
    print_header("CREATING USERS")
    
    from utils.validators import hash_password
    
    users_data = [
        # COORDINATOR
        {
            'email': 'tamim.khan@bahria.edu.pk',
            'password': 'Tamim123',
            'first_name': 'Tamim',
            'last_name': 'Khan',
            'role': 'coordinator',
            'extra': {
                'employee_id': 'EMP-COORD-001',
                'department': 'Computer Science',
                'assigned_semester': 'Fall 2024'
            }
        },
        
        # FACULTY MEMBERS
        {
            'email': 'ayesha.khan@bahria.edu.pk',
            'password': 'Ayesha123',
            'first_name': 'Ayesha',
            'last_name': 'Khan',
            'role': 'supervisor',
            'extra': {
                'employee_id': 'EMP-FAC-001',
                'designation': 'Assistant Professor',
                'department': 'Computer Science',
                'expertise_areas': ['Artificial Intelligence', 'Machine Learning']
            }
        },
        {
            'email': 'bilal.hassan@bahria.edu.pk',
            'password': 'Bilal123',
            'first_name': 'Bilal',
            'last_name': 'Hassan',
            'role': 'supervisor',
            'extra': {
                'employee_id': 'EMP-FAC-002',
                'designation': 'Associate Professor',
                'department': 'Computer Science',
                'expertise_areas': ['Software Engineering', 'Database Systems']
            }
        },
        {
            'email': 'fatima.ali@bahria.edu.pk',
            'password': 'Fatima123',
            'first_name': 'Fatima',
            'last_name': 'Ali',
            'role': 'supervisor',
            'extra': {
                'employee_id': 'EMP-FAC-003',
                'designation': 'Professor',
                'department': 'Computer Science',
                'expertise_areas': ['Computer Vision', 'Deep Learning']
            }
        },
        
        # STUDENTS
        {
            'email': '01-131-192-036@student.bahria.edu.pk',
            'password': 'Ahmed123',
            'first_name': 'Ahmed',
            'last_name': 'Khan',
            'role': 'student',
            'extra': {
                'registration_number': '01-131-192-036',
                'program': 'BS Software Engineering',
                'semester': 7,
                'cgpa': 3.2
            }
        },
        {
            'email': '01-131-192-037@student.bahria.edu.pk',
            'password': 'Sara123',
            'first_name': 'Sara',
            'last_name': 'Malik',
            'role': 'student',
            'extra': {
                'registration_number': '01-131-192-037',
                'program': 'BS Software Engineering',
                'semester': 7,
                'cgpa': 3.5
            }
        },
        {
            'email': '01-131-192-038@student.bahria.edu.pk',
            'password': 'Hassan123',
            'first_name': 'Hassan',
            'last_name': 'Ali',
            'role': 'student',
            'extra': {
                'registration_number': '01-131-192-038',
                'program': 'BS Software Engineering',
                'semester': 7,
                'cgpa': 3.3
            }
        }
    ]
    
    created_count = 0
    
    for user_data in users_data:
        try:
            # Create user
            user = User(
                email=user_data['email'],
                password_hash=hash_password(user_data['password']),
                first_name=user_data['first_name'],
                last_name=user_data['last_name'],
                role=user_data['role'],
                is_active=True
            )
            db.session.add(user)
            db.session.flush()
            
            # Create role-specific record
            if user_data['role'] == 'coordinator':
                coordinator = Coordinator(
                    user_id=user.user_id,
                    employee_id=user_data['extra']['employee_id'],
                    department=user_data['extra']['department'],
                    assigned_semester=user_data['extra']['assigned_semester']
                )
                db.session.add(coordinator)
            
            elif user_data['role'] == 'supervisor':
                faculty = Faculty(
                    user_id=user.user_id,
                    employee_id=user_data['extra']['employee_id'],
                    designation=user_data['extra']['designation'],
                    department=user_data['extra']['department'],
                    expertise_areas=user_data['extra']['expertise_areas']
                )
                db.session.add(faculty)
            
            elif user_data['role'] == 'student':
                student = Student(
                    user_id=user.user_id,
                    registration_number=user_data['extra']['registration_number'],
                    program=user_data['extra']['program'],
                    semester=user_data['extra']['semester'],
                    cgpa=user_data['extra']['cgpa']
                )
                student.check_eligibility()
                db.session.add(student)
            
            db.session.commit()
            print_success(f"Created: {user_data['email']} ({user_data['role']})")
            created_count += 1
            
        except Exception as e:
            db.session.rollback()
            print_error(f"Failed to create {user_data['email']}: {str(e)}")
    
    return created_count

def print_credentials():
    """Print all credentials"""
    print_header("USER CREDENTIALS")
    
    print(f"\n{YELLOW}COORDINATOR:{RESET}")
    print(f"  Email: tamim.khan@bahria.edu.pk")
    print(f"  Password: Tamim123")
    
    print(f"\n{YELLOW}FACULTY MEMBERS:{RESET}")
    print(f"  1. Dr. Ayesha Khan")
    print(f"     Email: ayesha.khan@bahria.edu.pk")
    print(f"     Password: Ayesha123")
    print(f"  2. Dr. Bilal Hassan")
    print(f"     Email: bilal.hassan@bahria.edu.pk")
    print(f"     Password: Bilal123")
    print(f"  3. Dr. Fatima Ali")
    print(f"     Email: fatima.ali@bahria.edu.pk")
    print(f"     Password: Fatima123")
    
    print(f"\n{YELLOW}STUDENTS:{RESET}")
    print(f"  1. Ahmed Khan")
    print(f"     Email: 01-131-192-036@student.bahria.edu.pk")
    print(f"     Password: Ahmed123")
    print(f"  2. Sara Malik")
    print(f"     Email: 01-131-192-037@student.bahria.edu.pk")
    print(f"     Password: Sara123")
    print(f"  3. Hassan Ali")
    print(f"     Email: 01-131-192-038@student.bahria.edu.pk")
    print(f"     Password: Hassan123")
    
    print(f"\n{BLUE}{'='*60}{RESET}\n")

def main():
    """Main setup function"""
    print_header("DATABASE RESET AND USER SETUP")
    
    app = create_app('development')
    
    with app.app_context():
        # Step 1: Create tables
        if not create_tables():
            print_error("Failed to create tables. Exiting.")
            return
        
        # Step 2: Clear database
        if not clear_database():
            print_error("Failed to clear database. Exiting.")
            return
        
        # Step 3: Create users
        created = create_users()
        
        # Step 4: Print credentials
        print_credentials()
        
        # Summary
        print_header("SETUP COMPLETE")
        print_success(f"Created {created} users successfully!")
        print_info("You can now run:")
        print_info("  - python test_phase1.py")
        print_info("  - python test_phase2.py")
        print(f"\n{BLUE}{'='*60}{RESET}\n")

if __name__ == '__main__':
    main()
