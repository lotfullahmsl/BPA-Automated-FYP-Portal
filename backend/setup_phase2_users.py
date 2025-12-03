"""
Setup Phase 2 Users
Creates coordinator and faculty users for Phase 2 testing

Run: python setup_phase2_users.py
"""
import requests

BASE_URL = 'http://localhost:5000/api'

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

def create_user(user_data, user_type):
    """Create a user"""
    try:
        response = requests.post(f'{BASE_URL}/auth/register', json=user_data)
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success(f"{user_type} created: {user_data['email']}")
            return True
        elif response.status_code == 409:
            print_info(f"{user_type} already exists: {user_data['email']}")
            return True
        else:
            print_error(f"Failed to create {user_type}: {data.get('error', 'Unknown')}")
            return False
    except Exception as e:
        print_error(f"Error creating {user_type}: {str(e)}")
        return False

def setup_users():
    """Setup all Phase 2 users"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}SETTING UP PHASE 2 USERS{RESET}")
    print(f"{BLUE}{'='*60}{RESET}\n")
    
    users = [
        # Coordinator - Dr. Tamim
        {
            "email": "tamim.ahmed@bahria.edu.pk",
            "password": "Tamim123",
            "first_name": "Tamim",
            "last_name": "Ahmed",
            "role": "coordinator",
            "employee_id": "EMP-COORD-001",
            "department": "Computer Science",
            "assigned_semester": "Fall 2024"
        },
        
        # Faculty 1 - Dr. Ayesha
        {
            "email": "ayesha.khan@bahria.edu.pk",
            "password": "Ayesha123",
            "first_name": "Ayesha",
            "last_name": "Khan",
            "role": "supervisor",
            "employee_id": "EMP-FAC-001",
            "designation": "Assistant Professor",
            "department": "Computer Science",
            "expertise_areas": ["Artificial Intelligence", "Machine Learning"]
        },
        
        # Faculty 2 - Dr. Bilal
        {
            "email": "bilal.hassan@bahria.edu.pk",
            "password": "Bilal123",
            "first_name": "Bilal",
            "last_name": "Hassan",
            "role": "supervisor",
            "employee_id": "EMP-FAC-002",
            "designation": "Associate Professor",
            "department": "Computer Science",
            "expertise_areas": ["Software Engineering", "Database Systems"]
        },
        
        # Faculty 3 - Dr. Fatima
        {
            "email": "fatima.ali@bahria.edu.pk",
            "password": "Fatima123",
            "first_name": "Fatima",
            "last_name": "Ali",
            "role": "supervisor",
            "employee_id": "EMP-FAC-003",
            "designation": "Professor",
            "department": "Computer Science",
            "expertise_areas": ["Computer Vision", "Deep Learning"]
        }
    ]
    
    success_count = 0
    for user in users:
        user_type = "Coordinator" if user['role'] == 'coordinator' else "Faculty"
        if create_user(user, f"{user_type} - {user['first_name']} {user['last_name']}"):
            success_count += 1
    
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}SETUP COMPLETE: {success_count}/{len(users)} users ready{RESET}")
    print(f"{BLUE}{'='*60}{RESET}\n")
    
    if success_count == len(users):
        print_success("All Phase 2 users are ready!")
        print_info("You can now run: python test_phase2.py")
    else:
        print_error("Some users failed to create. Check errors above.")

if __name__ == '__main__':
    setup_users()
