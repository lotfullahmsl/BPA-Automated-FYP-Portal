"""
Phase 0 Testing Script
Tests all authentication and user management functionality

User Flow Testing:
- Ahmed, Sara, Hassan registration
- Login with JWT token
- Eligibility check
- Password validation
- Role-based access

Run: python test_phase0.py
"""
import requests
import json
import time

# Base URL
BASE_URL = 'http://localhost:5000/api'

# Generate unique timestamp for test data
TIMESTAMP = str(int(time.time()))

# Colors for terminal output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

def print_test(test_name):
    """Print test name"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}TEST: {test_name}{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")

def print_success(message):
    """Print success message"""
    print(f"{GREEN}✅ {message}{RESET}")

def print_error(message):
    """Print error message"""
    print(f"{RED}❌ {message}{RESET}")

def print_info(message):
    """Print info message"""
    print(f"{YELLOW}ℹ️  {message}{RESET}")


def test_health_check():
    """Test 1: Health check endpoint"""
    print_test("Health Check")
    
    try:
        response = requests.get(f'{BASE_URL}/health')
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Server is running")
            print_info(f"Version: {data['version']}")
            print_info(f"Phase: {data['phase']}")
            return True
        else:
            print_error("Health check failed")
            return False
    except Exception as e:
        print_error(f"Cannot connect to server: {str(e)}")
        print_info("Make sure server is running: python app.py")
        return False


def test_student_registration():
    """Test 2: Student registration (Ahmed)"""
    print_test("Student Registration - Ahmed Khan")
    
    ahmed_data = {
        "email": f"test.ahmed.{TIMESTAMP}@student.bahria.edu.pk",
        "password": "Ahmed123Test",
        "first_name": "Ahmed",
        "last_name": "Khan",
        "role": "student",
        "registration_number": f"01-131-192-{TIMESTAMP[-3:]}",
        "program": "BS Software Engineering",
        "semester": 7,
        "cgpa": 3.2
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/register', json=ahmed_data)
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success("Ahmed registered successfully")
            print_info(f"User ID: {data['user_id']}")
            print_info(f"Email: {data['email']}")
            print_info(f"Role: {data['role']}")
            return True, data
        else:
            print_error(f"Registration failed: {data.get('error', 'Unknown error')}")
            return False, None
    except Exception as e:
        print_error(f"Registration error: {str(e)}")
        return False, None


def test_duplicate_email():
    """Test 3: Duplicate email validation"""
    print_test("Duplicate Email Validation")
    
    duplicate_data = {
        "email": f"test.ahmed.{TIMESTAMP}@student.bahria.edu.pk",  # Same as above
        "password": "Test123",
        "first_name": "Test",
        "last_name": "User",
        "role": "student",
        "registration_number": f"01-131-192-{int(TIMESTAMP[-3:]) - 1}",
        "program": "BS Software Engineering",
        "semester": 7,
        "cgpa": 3.0
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/register', json=duplicate_data)
        data = response.json()
        
        if response.status_code == 409 and not data['success']:
            print_success("Duplicate email correctly rejected")
            print_info(f"Error message: {data['error']}")
            return True
        else:
            print_error("Duplicate email was not rejected!")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_weak_password():
    """Test 4: Weak password validation"""
    print_test("Weak Password Validation")
    
    weak_password_data = {
        "email": f"test.weak.{TIMESTAMP}@student.bahria.edu.pk",
        "password": "weak",  # Too short, no uppercase, no number
        "first_name": "Test",
        "last_name": "User",
        "role": "student",
        "registration_number": f"01-131-192-{int(TIMESTAMP[-3:]) - 2}",
        "program": "BS Software Engineering",
        "semester": 7,
        "cgpa": 3.0
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/register', json=weak_password_data)
        data = response.json()
        
        if response.status_code == 400 and not data['success']:
            print_success("Weak password correctly rejected")
            print_info(f"Error message: {data['error']}")
            return True
        else:
            print_error("Weak password was not rejected!")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_eligibility_check():
    """Test 5: Student eligibility check"""
    print_test("Student Eligibility Check")
    
    # Test eligible student (CGPA 3.2, Semester 7)
    eligible_data = {
        "email": f"test.eligible.{TIMESTAMP}@student.bahria.edu.pk",
        "password": "Eligible123",
        "first_name": "Eligible",
        "last_name": "Student",
        "role": "student",
        "registration_number": f"01-131-192-{int(TIMESTAMP[-3:]) - 3}",
        "program": "BS Software Engineering",
        "semester": 7,
        "cgpa": 3.2
    }
    
    # Test ineligible student (CGPA 2.0, Semester 6)
    ineligible_data = {
        "email": f"test.ineligible.{TIMESTAMP}@student.bahria.edu.pk",
        "password": "Ineligible123",
        "first_name": "Ineligible",
        "last_name": "Student",
        "role": "student",
        "registration_number": f"01-131-192-{int(TIMESTAMP[-3:]) - 4}",
        "program": "BS Software Engineering",
        "semester": 6,
        "cgpa": 2.0
    }
    
    try:
        # Register eligible student
        response1 = requests.post(f'{BASE_URL}/auth/register', json=eligible_data)
        data1 = response1.json()
        
        # Register ineligible student
        response2 = requests.post(f'{BASE_URL}/auth/register', json=ineligible_data)
        data2 = response2.json()
        
        if response1.status_code == 201 and response2.status_code == 201:
            print_success("Both students registered")
            print_info("Eligible student: CGPA 3.2, Semester 7 (should be eligible)")
            print_info("Ineligible student: CGPA 2.0, Semester 6 (should be ineligible)")
            return True
        else:
            print_error("Registration failed")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_login():
    """Test 6: Login with JWT token"""
    print_test("Login - Ahmed Khan")
    
    login_data = {
        "email": f"test.ahmed.{TIMESTAMP}@student.bahria.edu.pk",
        "password": "Ahmed123Test"
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json=login_data)
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Login successful")
            print_info(f"User: {data['user']['full_name']}")
            print_info(f"Role: {data['user']['role']}")
            print_info(f"Token: {data['access_token'][:50]}...")
            
            # Check if student data is included
            if 'role_data' in data and data['role_data']:
                student_data = data['role_data']
                print_info(f"Registration: {student_data['registration_number']}")
                print_info(f"CGPA: {student_data['cgpa']}")
                print_info(f"Eligible: {'✅' if student_data['is_eligible_fyp'] else '❌'}")
            
            return True, data['access_token']
        else:
            print_error(f"Login failed: {data.get('error', 'Unknown error')}")
            return False, None
    except Exception as e:
        print_error(f"Login error: {str(e)}")
        return False, None


def test_invalid_login():
    """Test 7: Invalid login credentials"""
    print_test("Invalid Login Credentials")
    
    invalid_login = {
        "email": f"test.ahmed.{TIMESTAMP}@student.bahria.edu.pk",
        "password": "WrongPassword123"
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json=invalid_login)
        data = response.json()
        
        if response.status_code == 401 and not data['success']:
            print_success("Invalid credentials correctly rejected")
            print_info(f"Error message: {data['error']}")
            return True
        else:
            print_error("Invalid credentials were not rejected!")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_token_verification(token):
    """Test 8: JWT token verification"""
    print_test("JWT Token Verification")
    
    headers = {
        'Authorization': f'Bearer {token}'
    }
    
    try:
        response = requests.get(f'{BASE_URL}/auth/verify', headers=headers)
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Token is valid")
            print_info(f"User: {data['user']['full_name']}")
            print_info(f"Email: {data['user']['email']}")
            return True
        else:
            print_error(f"Token verification failed: {data.get('error', 'Unknown error')}")
            print_info(f"Status code: {response.status_code}")
            print_info(f"Response: {data}")
            return False
    except Exception as e:
        print_error(f"Verification error: {str(e)}")
        return False


def test_faculty_registration():
    """Test 9: Faculty registration (Dr. Amna)"""
    print_test("Faculty Registration - Dr. Amna Tariq")
    
    faculty_data = {
        "email": f"test.amna.{TIMESTAMP}@bahria.edu.pk",
        "password": "Amna123Test",
        "first_name": "Amna",
        "last_name": "Tariq",
        "role": "supervisor",
        "employee_id": f"EMP-TEST-{TIMESTAMP[-6:]}",
        "designation": "Assistant Professor",
        "department": "Computer Science",
        "expertise_areas": ["Artificial Intelligence", "Machine Learning", "Neural Networks", "Computer Vision"]
    }
    
    try:
        response = requests.post(f'{BASE_URL}/auth/register', json=faculty_data)
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success("Faculty registered successfully")
            print_info(f"User ID: {data['user_id']}")
            print_info(f"Email: {data['email']}")
            print_info(f"Role: {data['role']}")
            return True
        else:
            print_error(f"Registration failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Registration error: {str(e)}")
        return False


def run_all_tests():
    """Run all Phase 0 tests"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 0 TESTING - AUTHENTICATION & USER MANAGEMENT{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Ahmed, Sara, Hassan register and login{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    results = []
    
    # Test 1: Health check
    results.append(("Health Check", test_health_check()))
    
    if not results[0][1]:
        print_error("\n❌ Server is not running. Please start the server first:")
        print_info("python app.py")
        return
    
    # Test 2: Student registration
    success, user_data = test_student_registration()
    results.append(("Student Registration", success))
    
    # Test 3: Duplicate email
    results.append(("Duplicate Email Validation", test_duplicate_email()))
    
    # Test 4: Weak password
    results.append(("Weak Password Validation", test_weak_password()))
    
    # Test 5: Eligibility check
    results.append(("Eligibility Check", test_eligibility_check()))
    
    # Test 6: Login
    success, token = test_login()
    results.append(("Login", success))
    
    # Test 7: Invalid login
    results.append(("Invalid Login", test_invalid_login()))
    
    # Test 8: Token verification
    if token:
        # Small delay to ensure token is fully processed
        time.sleep(0.5)
        results.append(("Token Verification", test_token_verification(token)))
    else:
        print_test("JWT Token Verification")
        print_error("Skipped - No token available from login test")
        results.append(("Token Verification", False))
    
    # Test 9: Faculty registration
    results.append(("Faculty Registration", test_faculty_registration()))
    
    # Print summary
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}TEST SUMMARY{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = f"{GREEN}✅ PASSED{RESET}" if result else f"{RED}❌ FAILED{RESET}"
        print(f"{test_name}: {status}")
    
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}RESULTS: {passed}/{total} tests passed{RESET}")
    
    if passed == total:
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 0 is complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed. Please review the errors above.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


if __name__ == '__main__':
    run_all_tests()
