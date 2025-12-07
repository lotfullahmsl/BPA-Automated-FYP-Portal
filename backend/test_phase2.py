"""
Phase 2 Testing Script
Tests panel assignment and evaluation

User Flow Testing:
- Dr. Tamim (coordinator) reviews proposals
- Assigns panel: Dr. Ayesha, Dr. Bilal, Dr. Fatima
- Panel members evaluate and score proposal
- Dr. Tamim approves proposal based on scores

Run: python test_phase2.py
"""
import requests
import json

# Base URL
BASE_URL = 'http://localhost:5000/api'

# Colors for terminal output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

# Store tokens and IDs
tokens = {}
ids = {}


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
            return None
    except Exception as e:
        print_error(f"Login error: {str(e)}")
        return None


def test_server_health():
    """Check if server is running"""
    print_test("Server Health Check")
    
    try:
        response = requests.get(f'{BASE_URL}/health', timeout=2)
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Server is running")
            print_info(f"Version: {data['version']}")
            print_info(f"Phases: {', '.join(data['phases'].keys())}")
            return True
        else:
            print_error("Server health check failed")
            return False
    except Exception as e:
        print_error(f"Cannot connect to server: {str(e)}")
        print_info("Please start the server: python app.py")
        return False


def test_coordinator_login():
    """Test 1: Coordinator login"""
    print_test("Coordinator Login - Dr. Tamim")
    
    # Use the actual email from database
    token = login_user('tamim.khan@bahria.edu.pk', 'Tamim123')
    if not token:
        print_error("Failed to login as coordinator")
        return False
    
    tokens['coordinator'] = token
    print_success("Dr. Tamim logged in successfully")
    return True


def test_get_proposals():
    """Test 2: Get all proposals"""
    print_test("Get All Proposals")
    
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/proposals',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"Retrieved {data['count']} proposals")
            
            if data['count'] > 0:
                proposal = data['proposals'][0]
                ids['proposal_id'] = proposal['proposal_id']
                ids['group_id'] = proposal['group_id']
                print_info(f"Proposal ID: {proposal['proposal_id']}")
                print_info(f"Title: {proposal['title'][:50]}...")
                print_info(f"Status: {proposal['status']}")
                print_info(f"Students: {len(proposal.get('students', []))}")
                return True
            else:
                print_error("No proposals found. Run test_phase1.py first!")
                return False
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_get_faculty():
    """Test 3: Get available faculty"""
    print_test("Get Available Faculty")
    
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/faculty',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"Retrieved {data['count']} faculty members")
            
            if data['count'] >= 3:
                # Store first 3 faculty IDs for panel
                ids['faculty_ids'] = [f['faculty_id'] for f in data['faculty'][:3]]
                for i, faculty in enumerate(data['faculty'][:3], 1):
                    print_info(f"Faculty {i}: {faculty['name']} ({faculty['designation']})")
                return True
            else:
                print_error("Not enough faculty members. Need at least 3!")
                return False
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_assign_panel():
    """Test 4: Assign panel to proposal"""
    print_test("Assign Panel Members")
    
    if 'proposal_id' not in ids or 'faculty_ids' not in ids:
        print_error("Missing proposal_id or faculty_ids")
        return False
    
    try:
        response = requests.post(
            f'{BASE_URL}/coordinator/proposals/{ids["proposal_id"]}/assign-panel',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'},
            json={'evaluator_ids': ids['faculty_ids']}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Panel assigned successfully")
            print_info(f"Assigned {len(data['evaluators'])} evaluators")
            for evaluator in data['evaluators']:
                print_info(f"  - {evaluator['name']} ({evaluator['designation']})")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_faculty_login_and_assignments():
    """Test 5: Faculty login and view assignments"""
    print_test("Faculty Login - Panel Members")
    
    # Try the faculty members that were created
    # First try ayesha.khan, if not exists try amna.tariq
    token = login_user('ayesha.khan@bahria.edu.pk', 'Ayesha123')
    if not token:
        # Try alternative faculty member from DB
        token = login_user('amna.tariq@bahria.edu.pk', 'Amna123')
    
    if not token:
        print_error("Failed to login as faculty")
        return False
    
    tokens['faculty1'] = token
    print_success("Faculty member logged in")
    
    # Get assignments
    try:
        response = requests.get(
            f'{BASE_URL}/evaluations/my-assignments',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"Retrieved {data['count']} assignments")
            
            if data['count'] > 0:
                assignment = data['assignments'][0]
                ids['evaluation_id'] = assignment['evaluation_id']
                print_info(f"Evaluation ID: {assignment['evaluation_id']}")
                print_info(f"Proposal: {assignment['proposal']['title'][:50]}...")
                print_info(f"Status: {'Completed' if assignment['evaluation_status']['completed'] else 'Pending'}")
                return True
            else:
                print_error("No assignments found")
                return False
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_submit_evaluation():
    """Test 6: Submit evaluation scores"""
    print_test("Submit Evaluation - Dr. Ayesha (Score: 88)")
    
    if 'evaluation_id' not in ids:
        print_error("Missing evaluation_id")
        return False
    
    # Dr. Ayesha's scores (Total: 88/100)
    evaluation_data = {
        'problem_clarity': 18,          # 18/20
        'objectives_clarity': 13,       # 13/15
        'methodology_soundness': 22,    # 22/25
        'innovation_feasibility': 17,   # 17/20
        'literature_review': 9,         # 9/10
        'presentation_quality': 9,      # 9/10
        'comments': 'Excellent proposal with clear objectives and sound methodology. Minor improvements needed in literature review.'
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/evaluations/{ids["evaluation_id"]}/submit',
            headers={'Authorization': f'Bearer {tokens["faculty1"]}'},
            json=evaluation_data
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Evaluation submitted successfully")
            print_info(f"Total Score: {data['evaluation']['total_score']}/100")
            print_info("Breakdown:")
            print_info(f"  Problem Clarity: {evaluation_data['problem_clarity']}/20")
            print_info(f"  Objectives: {evaluation_data['objectives_clarity']}/15")
            print_info(f"  Methodology: {evaluation_data['methodology_soundness']}/25")
            print_info(f"  Innovation: {evaluation_data['innovation_feasibility']}/20")
            print_info(f"  Literature: {evaluation_data['literature_review']}/10")
            print_info(f"  Presentation: {evaluation_data['presentation_quality']}/10")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_submit_remaining_evaluations():
    """Test 7: Submit remaining panel evaluations"""
    print_test("Submit Remaining Evaluations")
    
    # Login and submit for other 2 faculty members
    faculty_data = [
        {
            'email': 'bilal.hassan@bahria.edu.pk',
            'password': 'Bilal123',
            'name': 'Dr. Bilal',
            'score': 85,
            'scores': {
                'problem_clarity': 17,
                'objectives_clarity': 12,
                'methodology_soundness': 21,
                'innovation_feasibility': 16,
                'literature_review': 10,
                'presentation_quality': 9,
                'comments': 'Good proposal with solid foundation. Could benefit from more detailed methodology.'
            }
        },
        {
            'email': 'fatima.ali@bahria.edu.pk',
            'password': 'Fatima123',
            'name': 'Dr. Fatima',
            'score': 90,
            'scores': {
                'problem_clarity': 19,
                'objectives_clarity': 14,
                'methodology_soundness': 23,
                'innovation_feasibility': 18,
                'literature_review': 8,
                'presentation_quality': 8,
                'comments': 'Outstanding proposal with innovative approach and comprehensive methodology.'
            }
        }
    ]
    
    success_count = 0
    
    for faculty in faculty_data:
        # Login
        token = login_user(faculty['email'], faculty['password'])
        if not token:
            print_error(f"Failed to login as {faculty['name']}")
            continue
        
        # Get assignments
        try:
            response = requests.get(
                f'{BASE_URL}/evaluations/my-assignments',
                headers={'Authorization': f'Bearer {token}'}
            )
            data = response.json()
            
            if response.status_code == 200 and data['success'] and data['count'] > 0:
                eval_id = data['assignments'][0]['evaluation_id']
                
                # Submit evaluation
                response = requests.post(
                    f'{BASE_URL}/evaluations/{eval_id}/submit',
                    headers={'Authorization': f'Bearer {token}'},
                    json=faculty['scores']
                )
                data = response.json()
                
                if response.status_code == 200 and data['success']:
                    print_success(f"{faculty['name']} submitted score: {data['evaluation']['total_score']}/100")
                    success_count += 1
                else:
                    print_error(f"{faculty['name']} evaluation failed: {data.get('error', 'Unknown')}")
            else:
                print_error(f"{faculty['name']} has no assignments")
        except Exception as e:
            print_error(f"Error for {faculty['name']}: {str(e)}")
    
    return success_count == 2


def test_get_proposal_evaluations():
    """Test 8: Get all evaluations for proposal"""
    print_test("Get Proposal Evaluations")
    
    if 'proposal_id' not in ids:
        print_error("Missing proposal_id")
        return False
    
    try:
        response = requests.get(
            f'{BASE_URL}/evaluations/proposal/{ids["proposal_id"]}',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"Retrieved {data['count']} evaluations")
            
            if data.get('average_score'):
                print_info(f"Average Score: {data['average_score']}/100")
            
            for i, evaluation in enumerate(data['evaluations'], 1):
                if evaluation.get('evaluator'):
                    print_info(f"Evaluator {i}: {evaluation['evaluator']['name']} - Score: {evaluation['total_score']}/100")
            
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_approve_proposal():
    """Test 9: Approve proposal"""
    print_test("Approve Proposal - Dr. Tamim")
    
    if 'proposal_id' not in ids:
        print_error("Missing proposal_id")
        return False
    
    try:
        response = requests.post(
            f'{BASE_URL}/coordinator/proposals/{ids["proposal_id"]}/approve',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Proposal approved successfully!")
            print_info(f"Average Score: {data['average_score']}/100")
            print_info("Students will receive approval notification")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_verify_proposal_status():
    """Test 10: Verify proposal status is approved"""
    print_test("Verify Proposal Status")
    
    if 'proposal_id' not in ids:
        print_error("Missing proposal_id")
        return False
    
    try:
        response = requests.get(
            f'{BASE_URL}/proposals/{ids["proposal_id"]}',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            status = data['proposal']['status']
            print_info(f"Proposal Status: {status}")
            
            if status == 'approved':
                print_success("Proposal status is APPROVED ✅")
                if data['proposal'].get('approval_date'):
                    print_info(f"Approved on: {data['proposal']['approval_date']}")
                return True
            else:
                print_error(f"Expected 'approved' but got '{status}'")
                return False
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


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
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 2 is complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed. Please review the errors above.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


def run_all_tests():
    """Run all Phase 2 tests"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 2 TESTING - PANEL ASSIGNMENT & EVALUATION{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Dr. Tamim assigns panel, faculty evaluate, proposal approved{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    results = []
    
    # Check server health
    if not test_server_health():
        print_error("\n❌ Server is not running. Please start it first:")
        print_info("python app.py")
        return
    
    results.append(("Server Health", True))
    
    # Test 1: Coordinator login
    success = test_coordinator_login()
    results.append(("Coordinator Login", success))
    if not success:
        print_summary(results)
        return
    
    # Test 2: Get proposals
    success = test_get_proposals()
    results.append(("Get Proposals", success))
    if not success:
        print_summary(results)
        return
    
    # Test 3: Get faculty
    success = test_get_faculty()
    results.append(("Get Faculty", success))
    if not success:
        print_summary(results)
        return
    
    # Test 4: Assign panel
    success = test_assign_panel()
    results.append(("Assign Panel", success))
    if not success:
        print_summary(results)
        return
    
    # Test 5: Faculty login and assignments
    success = test_faculty_login_and_assignments()
    results.append(("Faculty Assignments", success))
    if not success:
        print_summary(results)
        return
    
    # Test 6: Submit evaluation
    success = test_submit_evaluation()
    results.append(("Submit Evaluation 1", success))
    
    # Test 7: Submit remaining evaluations
    success = test_submit_remaining_evaluations()
    results.append(("Submit Evaluations 2-3", success))
    
    # Test 8: Get proposal evaluations
    success = test_get_proposal_evaluations()
    results.append(("Get Evaluations", success))
    
    # Test 9: Approve proposal
    success = test_approve_proposal()
    results.append(("Approve Proposal", success))
    
    # Test 10: Verify status
    success = test_verify_proposal_status()
    results.append(("Verify Status", success))
    
    # Print summary
    print_summary(results)


if __name__ == '__main__':
    run_all_tests()
