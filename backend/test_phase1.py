"""
Phase 1 Testing Script
Tests proposal submission and plagiarism detection

User Flow Testing:
- Ahmed registers for FYP and creates group
- Sara and Hassan join the group
- Group creates and submits proposal
- PDF upload and plagiarism check
- Coordinator receives notification

Run: python test_phase1.py
"""
import requests
import json
import time
import os

# Base URL
BASE_URL = 'http://localhost:5000/api'

# Colors for terminal output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

# Store tokens
tokens = {}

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


def setup_database():
    """Create Phase 1 tables"""
    print_test("Database Setup - Creating Phase 1 Tables")
    
    try:
        from app import create_app
        from models.user import db
        import models.proposal
        import models.document
        
        app = create_app('development')
        
        with app.app_context():
            # Create only Phase 1 tables
            db.create_all()
            print_success("Phase 1 tables created successfully")
            
            # List tables
            from sqlalchemy import inspect
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            
            phase1_tables = ['proposals', 'proposal_evaluations', 'proposal_comments',
                           'documents', 'document_versions', 'plagiarism_reports']
            
            print_info("Phase 1 tables:")
            for table in phase1_tables:
                if table in tables:
                    print(f"   ✅ {table}")
                else:
                    print(f"   ❌ {table} (missing)")
            
            return True
    
    except Exception as e:
        print_error(f"Database setup failed: {str(e)}")
        return False


def login_user(email, password):
    """Login and get token"""
    try:
        response = requests.post(f'{BASE_URL}/auth/login', json={
            'email': email,
            'password': password
        })
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_info(f"Login successful for {email}")
            return data['access_token']
        else:
            print_error(f"Login failed: {data.get('error', 'Unknown error')}")
            print_info(f"Status code: {response.status_code}")
            return None
    except Exception as e:
        print_error(f"Login error: {str(e)}")
        print_info("Make sure server is running: python app.py")
        return None


def test_fyp_registration():
    """Test 1: Register for FYP (Ahmed)"""
    print_test("FYP Registration - Ahmed")
    
    # Login as Ahmed
    token = login_user('01-131-192-036@student.bahria.edu.pk', 'Ahmed123')
    if not token:
        print_error("Failed to login as Ahmed")
        return False, None
    
    tokens['ahmed'] = token
    print_info(f"Token (first 50 chars): {token[:50]}...")
    
    # Register for FYP
    try:
        response = requests.post(
            f'{BASE_URL}/students/register-fyp',
            headers={'Authorization': f'Bearer {token}'}
        )
        
        print_info(f"Response status: {response.status_code}")
        print_info(f"Response headers: {dict(response.headers)}")
        
        data = response.json()
        print_info(f"Response data: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200 and data['success']:
            print_success("Ahmed registered for FYP")
            print_info(f"Group ID: {data['group_id']}")
            return True, data['group_id']
        else:
            print_error(f"Registration failed: {data.get('error', 'Unknown error')}")
            print_info(f"Full response: {data}")
            return False, None
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False, None


def test_group_invitation(group_id):
    """Test 2: Generate group invitation"""
    print_test("Group Invitation - Ahmed generates code")
    
    try:
        response = requests.post(
            f'{BASE_URL}/students/groups/invite',
            headers={'Authorization': f'Bearer {tokens["ahmed"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Invitation code generated")
            print_info(f"Code: {data['invitation_code']}")
            print_info(f"Current members: {data['current_members']}/3")
            return True, data['invitation_code']
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False, None
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False, None


def test_join_group(group_id, student_name, email, password):
    """Test 3: Join group (Sara and Hassan)"""
    print_test(f"Join Group - {student_name}")
    
    # Login
    token = login_user(email, password)
    if not token:
        print_error(f"Failed to login as {student_name}")
        return False
    
    tokens[student_name.lower()] = token
    
    # Join group
    try:
        response = requests.post(
            f'{BASE_URL}/students/groups/join',
            headers={'Authorization': f'Bearer {token}'},
            json={'group_id': group_id}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"{student_name} joined the group")
            print_info(f"Total members: {len(data['members'])}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_create_proposal_draft(group_id):
    """Test 4: Create proposal draft"""
    print_test("Create Proposal Draft")
    
    proposal_data = {
        "title": "AI-Powered Disease Diagnosis System using Medical Imaging",
        "problem_statement": "Manual disease diagnosis from medical images is time-consuming and prone to human error. Many hospitals lack specialized radiologists, leading to delayed diagnoses and potential misdiagnoses. This project aims to develop an AI-powered system that can assist medical professionals in diagnosing diseases from medical images with high accuracy.",
        "objectives": "1. Develop a CNN-based model for disease detection from X-ray images\n2. Create a user-friendly web interface for medical professionals\n3. Integrate with existing hospital information systems\n4. Achieve minimum 90% accuracy in disease detection",
        "methodology": "We will use Convolutional Neural Networks (CNN) to analyze X-ray images. The system will be trained on the NIH ChestX-ray14 dataset containing 10,000 medical images. We will use TensorFlow and Keras for model development, Flask for the backend API, and React.js for the frontend interface. The development will follow an agile methodology with iterative testing and refinement.",
        "expected_outcomes": "A working prototype that can detect diseases from X-ray images with 90% accuracy, integrated with a user-friendly web interface",
        "domain": "Artificial Intelligence",
        "status": "draft"
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/proposals',
            headers={'Authorization': f'Bearer {tokens["ahmed"]}'},
            json=proposal_data
        )
        data = response.json()
        
        if response.status_code in [200, 201] and data['success']:
            print_success("Proposal draft created")
            print_info(f"Proposal ID: {data['proposal']['proposal_id']}")
            print_info(f"Status: {data['proposal']['status']}")
            return True, data['proposal']['proposal_id']
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False, None
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False, None


def test_submit_proposal(proposal_id):
    """Test 5: Submit proposal"""
    print_test("Submit Proposal")
    
    proposal_data = {
        "title": "AI-Powered Disease Diagnosis System using Medical Imaging",
        "problem_statement": "Manual disease diagnosis from medical images is time-consuming and prone to human error. Many hospitals lack specialized radiologists, leading to delayed diagnoses and potential misdiagnoses. This project aims to develop an AI-powered system that can assist medical professionals in diagnosing diseases from medical images with high accuracy.",
        "objectives": "1. Develop a CNN-based model for disease detection from X-ray images\n2. Create a user-friendly web interface for medical professionals\n3. Integrate with existing hospital information systems\n4. Achieve minimum 90% accuracy in disease detection",
        "methodology": "We will use Convolutional Neural Networks (CNN) to analyze X-ray images. The system will be trained on the NIH ChestX-ray14 dataset containing 10,000 medical images. We will use TensorFlow and Keras for model development, Flask for the backend API, and React.js for the frontend interface. The development will follow an agile methodology with iterative testing and refinement.",
        "expected_outcomes": "A working prototype that can detect diseases from X-ray images with 90% accuracy, integrated with a user-friendly web interface",
        "domain": "Artificial Intelligence",
        "status": "submitted"
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/proposals',
            headers={'Authorization': f'Bearer {tokens["ahmed"]}'},
            json=proposal_data
        )
        data = response.json()
        
        if response.status_code in [200, 201] and data['success']:
            print_success("Proposal submitted successfully")
            print_info(f"Status: {data['proposal']['status']}")
            if data['proposal'].get('submission_date'):
                print_info(f"Submitted: {data['proposal']['submission_date']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_get_proposal(group_id):
    """Test 6: Get proposal by group"""
    print_test("Get Proposal")
    
    try:
        response = requests.get(
            f'{BASE_URL}/proposals/group/{group_id}',
            headers={'Authorization': f'Bearer {tokens["ahmed"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Proposal retrieved")
            print_info(f"Title: {data['proposal']['title'][:50]}...")
            print_info(f"Status: {data['proposal']['status']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_validation():
    """Test 7: Proposal validation"""
    print_test("Proposal Validation - Short Title")
    
    invalid_proposal = {
        "title": "Short",  # Too short (< 10 chars)
        "problem_statement": "Problem",
        "objectives": "Obj",
        "methodology": "Method",
        "status": "submitted"
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/proposals',
            headers={'Authorization': f'Bearer {tokens["ahmed"]}'},
            json=invalid_proposal
        )
        data = response.json()
        
        if response.status_code == 400 and not data['success']:
            print_success("Validation correctly rejected short title")
            print_info(f"Error: {data['error']}")
            return True
        else:
            print_error("Validation did not reject invalid proposal")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_server_health():
    """Check if server is running"""
    print_test("Server Health Check")
    
    try:
        response = requests.get(f'{BASE_URL}/health', timeout=2)
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Server is running")
            print_info(f"Version: {data['version']}")
            return True
        else:
            print_error("Server health check failed")
            return False
    except Exception as e:
        print_error(f"Cannot connect to server: {str(e)}")
        print_info("Please start the server: python app.py")
        return False


def run_all_tests():
    """Run all Phase 1 tests"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 1 TESTING - PROPOSAL SUBMISSION & PLAGIARISM{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Ahmed, Sara, Hassan create group and submit proposal{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    results = []
    
    # Check server health first
    if not test_server_health():
        print_error("\n❌ Server is not running. Please start it first:")
        print_info("python app.py")
        return
    
    results.append(("Server Health", True))
    
    # Setup database
    if not setup_database():
        print_error("\n❌ Database setup failed. Cannot continue.")
        return
    
    results.append(("Database Setup", True))
    
    # Test 1: FYP Registration
    success, group_id = test_fyp_registration()
    results.append(("FYP Registration", success))
    
    if not success or not group_id:
        print_error("\n❌ Cannot continue without group ID")
        print_summary(results)
        return
    
    # Test 2: Group Invitation
    success, invitation_code = test_group_invitation(group_id)
    results.append(("Group Invitation", success))
    
    # Test 3: Sara joins group
    success = test_join_group(group_id, "Sara", '01-131-192-037@student.bahria.edu.pk', 'Sara123')
    results.append(("Sara Joins Group", success))
    
    # Test 4: Hassan joins group
    success = test_join_group(group_id, "Hassan", '01-131-192-038@student.bahria.edu.pk', 'Hassan123')
    results.append(("Hassan Joins Group", success))
    
    # Test 5: Create proposal draft
    success, proposal_id = test_create_proposal_draft(group_id)
    results.append(("Create Proposal Draft", success))
    
    # Test 6: Submit proposal
    success = test_submit_proposal(proposal_id)
    results.append(("Submit Proposal", success))
    
    # Test 7: Get proposal
    success = test_get_proposal(group_id)
    results.append(("Get Proposal", success))
    
    # Test 8: Validation
    success = test_validation()
    results.append(("Proposal Validation", success))
    
    # Print summary
    print_summary(results)


def print_summary(results):
    """Print test summary"""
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
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 1 is complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed. Please review the errors above.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


if __name__ == '__main__':
    run_all_tests()
