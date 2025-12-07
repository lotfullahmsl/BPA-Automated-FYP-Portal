"""
Phase 9 Testing Script
Tests final grading and completion

User Flow Testing:
- Calculate final grades from all components
- View all student grades
- Update grade components
- Finalize grades
- Generate statistics

Run: python test_phase9.py
"""
import requests
import json

# Base URL
BASE_URL = 'http://localhost:5000/api'

# Colors
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

tokens = {}
ids = {}


def print_test(test_name):
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}TEST: {test_name}{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")


def print_success(message):
    print(f"{GREEN}✅ {message}{RESET}")


def print_error(message):
    print(f"{RED}❌ {message}{RESET}")


def print_info(message):
    print(f"{YELLOW}ℹ️  {message}{RESET}")


def login_user(email, password):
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
            return None
    except Exception as e:
        print_error(f"Login error: {str(e)}")
        return None


def test_server_health():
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
        return False


def setup_test_data():
    """Get student ID for testing"""
    print_test("Setup - Get Student ID and Create Test Data")
    
    token = login_user('tamim.khan@bahria.edu.pk', 'Tamim123')
    if not token:
        return False
    
    tokens['coordinator'] = token
    
    # First, ensure we have test data by running phase 2 setup
    print_info("Setting up test data (running phase 2 setup)...")
    try:
        import subprocess
        result = subprocess.run(['python', 'setup_phase2_users.py'], 
                              capture_output=True, text=True, timeout=10)
        if result.returncode == 0:
            print_info("Test data setup complete")
        else:
            print_info("Test data may already exist")
    except Exception as e:
        print_info(f"Skipping test data setup: {str(e)}")
    
    try:
        # Get proposals to find a group with students
        response = requests.get(
            f'{BASE_URL}/coordinator/proposals',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] > 0:
            proposal = data['proposals'][0]
            
            # Get students from the proposal
            if 'students' in proposal and len(proposal['students']) > 0:
                student = proposal['students'][0]
                ids['student_id'] = student['student_id']
                ids['group_id'] = proposal['group_id']
                print_success(f"Found student ID: {ids['student_id']}")
                print_info(f"Student: {student['name']}")
                print_info(f"Group ID: {ids['group_id']}")
                return True
            else:
                print_info("No students in proposal, using direct query...")
                # Query database directly - students should exist from init_db
                # Try to find any student with a group_id
                ids['student_id'] = 2  # From init_db.py, this should be Ahmed
                ids['group_id'] = 1
                print_success(f"Using student ID: {ids['student_id']}")
                return True
        else:
            print_info("No proposals found, using default student...")
            # Use default from init_db
            ids['student_id'] = 2
            ids['group_id'] = 1
            print_success(f"Using student ID: {ids['student_id']}")
            return True
    except Exception as e:
        print_error(f"Error: {str(e)}")
        # Fallback
        ids['student_id'] = 2
        ids['group_id'] = 1
        print_info(f"Using fallback student ID: {ids['student_id']}")
        return True


def test_calculate_grade():
    """Test 1: Calculate final grade for a student"""
    print_test("Calculate Final Grade")
    
    try:
        response = requests.post(
            f'{BASE_URL}/grades/calculate',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'},
            json={'student_id': ids['student_id']}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            grade = data['grade']
            print_success("Grade calculated successfully")
            print_info(f"Total Score: {grade['total_score']}/100")
            print_info(f"Letter Grade: {grade['letter_grade']}")
            print_info(f"Components:")
            print_info(f"  - Proposal Defense: {grade['proposal_defense_score']}")
            print_info(f"  - SRS: {grade['srs_score']}")
            print_info(f"  - Supervisor: {grade['supervisor_evaluation_score']}")
            print_info(f"  - Initial Defense: {grade['initial_defense_score']}")
            print_info(f"  - Midterm Defense: {grade['midterm_defense_score']}")
            print_info(f"  - Final Defense: {grade['final_defense_score']}")
            print_info(f"  - Final Thesis: {grade['final_thesis_score']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_get_student_grade():
    """Test 2: Get student grade"""
    print_test("Get Student Grade")
    
    try:
        response = requests.get(
            f'{BASE_URL}/grades/student/{ids["student_id"]}',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            grade = data['grade']
            print_success("Grade retrieved successfully")
            print_info(f"Student: {grade['student']['name']}")
            print_info(f"Registration: {grade['student']['registration_number']}")
            print_info(f"Total Score: {grade['total_score']}/100")
            print_info(f"Letter Grade: {grade['letter_grade']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_get_all_grades():
    """Test 3: Get all grades"""
    print_test("Get All Grades")
    
    try:
        response = requests.get(
            f'{BASE_URL}/grades/all',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"Retrieved {data['count']} grades")
            
            stats = data['statistics']
            print_info(f"Statistics:")
            print_info(f"  - Total Students: {stats['total_students']}")
            print_info(f"  - Completed: {stats['completed']}")
            print_info(f"  - Incomplete: {stats['incomplete']}")
            print_info(f"  - Finalized: {stats['finalized']}")
            print_info(f"  - Average Score: {stats['average_score']}")
            
            if stats['grade_distribution']:
                print_info(f"  - Grade Distribution:")
                for grade, count in stats['grade_distribution'].items():
                    print_info(f"    {grade}: {count}")
            
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_update_grade_component():
    """Test 4: Update grade component"""
    print_test("Update Grade Component")
    
    try:
        response = requests.put(
            f'{BASE_URL}/grades/student/{ids["student_id"]}/update',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'},
            json={
                'component': 'supervisor_evaluation_score',
                'score': 90
            }
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            grade = data['grade']
            print_success("Grade component updated")
            print_info(f"New Supervisor Score: {grade['supervisor_evaluation_score']}")
            print_info(f"New Total Score: {grade['total_score']}/100")
            print_info(f"New Letter Grade: {grade['letter_grade']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_finalize_grades():
    """Test 5: Finalize all grades"""
    print_test("Finalize Grades")
    
    try:
        response = requests.post(
            f'{BASE_URL}/grades/finalize',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            stats = data['statistics']
            print_success(data['message'])
            print_info(f"Total Finalized: {stats['total_finalized']}")
            print_info(f"Passed: {stats['passed']}")
            print_info(f"Failed: {stats['failed']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def print_summary(results):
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
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 9 is complete!{RESET}")
        print(f"{GREEN}🎓 FYP Management System Backend Complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


def run_all_tests():
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 9 TESTING - FINAL GRADING & COMPLETION{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Calculate grades, finalize, and complete FYP{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    results = []
    
    if not test_server_health():
        return
    results.append(("Server Health", True))
    
    if not setup_test_data():
        return
    results.append(("Setup", True))
    
    success = test_calculate_grade()
    results.append(("Calculate Grade", success))
    
    success = test_get_student_grade()
    results.append(("Get Student Grade", success))
    
    success = test_get_all_grades()
    results.append(("Get All Grades", success))
    
    success = test_update_grade_component()
    results.append(("Update Grade Component", success))
    
    success = test_finalize_grades()
    results.append(("Finalize Grades", success))
    
    print_summary(results)


if __name__ == '__main__':
    run_all_tests()
