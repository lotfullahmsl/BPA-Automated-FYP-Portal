"""
Phase 3 Testing Script (Guide's Phase 3)
Tests proposal defense scheduling and evaluation

User Flow Testing:
- Dr. Tamim schedules defense for Oct 25, 2025, 10:00 AM, Room D-205
- Assigns 3 panel members
- Panel members evaluate defense
- Calculate average score (87/100)
- Defense result: PASS

Run: python test_phase3_defense.py
"""
import requests
import json
from datetime import datetime, timedelta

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


def setup_database():
    """Create Phase 3 defense tables"""
    print_test("Database Setup - Creating Defense Tables")
    
    try:
        from app import create_app
        from models.user import db
        import models.defense
        
        app = create_app('development')
        
        with app.app_context():
            # Create defense tables
            db.create_all()
            print_success("Defense tables created successfully")
            
            # List tables
            from sqlalchemy import inspect
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            
            defense_tables = ['proposal_defenses', 'defense_panels', 'defense_evaluations']
            
            print_info("Defense tables:")
            for table in defense_tables:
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
            return True
        else:
            print_error("Server health check failed")
            return False
    except Exception as e:
        print_error(f"Cannot connect to server: {str(e)}")
        print_info("Please start the server: python app.py")
        return False


def test_schedule_defense():
    """Test 1: Schedule proposal defense"""
    print_test("Schedule Defense - Oct 25, 2025, 10:00 AM, Room D-205")
    
    # Login as coordinator
    token = login_user('tamim.khan@bahria.edu.pk', 'Tamim123')
    if not token:
        print_error("Failed to login as coordinator")
        return False
    
    tokens['coordinator'] = token
    
    # Get approved proposal
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/proposals?status=approved',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] > 0:
            proposal = data['proposals'][0]
            ids['proposal_id'] = proposal['proposal_id']
            print_info(f"Found approved proposal: {proposal['title'][:50]}...")
        else:
            print_error("No approved proposals found. Run test_phase2.py first!")
            return False
    except Exception as e:
        print_error(f"Error getting proposals: {str(e)}")
        return False
    
    # Schedule defense
    defense_date = datetime.now() + timedelta(days=30)
    defense_data = {
        'proposal_id': ids['proposal_id'],
        'defense_date': defense_date.date().isoformat(),
        'defense_time': '10:00',
        'location': 'Room D-205',
        'duration_minutes': 60
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/defenses/schedule',
            headers={'Authorization': f'Bearer {token}'},
            json=defense_data
        )
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success("Defense scheduled successfully")
            ids['defense_id'] = data['defense']['defense_id']
            print_info(f"Defense ID: {ids['defense_id']}")
            print_info(f"Date: {defense_date.strftime('%B %d, %Y')}")
            print_info(f"Time: 10:00 AM")
            print_info(f"Location: Room D-205")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_assign_defense_panel():
    """Test 2: Assign defense panel"""
    print_test("Assign Defense Panel - 3 Members")
    
    if 'coordinator' not in tokens or 'defense_id' not in ids:
        print_error("Missing coordinator token or defense_id")
        return False
    
    # Get faculty list
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/faculty',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] >= 3:
            faculty_list = data['faculty'][:3]
            panel_members = [
                {'faculty_id': faculty_list[0]['faculty_id'], 'role': 'chair'},
                {'faculty_id': faculty_list[1]['faculty_id'], 'role': 'member'},
                {'faculty_id': faculty_list[2]['faculty_id'], 'role': 'member'}
            ]
            ids['panel_faculty_ids'] = [f['faculty_id'] for f in faculty_list]
        else:
            print_error("Not enough faculty members")
            return False
    except Exception as e:
        print_error(f"Error getting faculty: {str(e)}")
        return False
    
    # Assign panel
    try:
        response = requests.post(
            f'{BASE_URL}/defenses/{ids["defense_id"]}/assign-panel',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'},
            json={'panel_members': panel_members}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Defense panel assigned successfully")
            for member in data['panel']:
                print_info(f"  {member['role'].title()}: {member['name']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_panel_member_evaluations():
    """Test 3: Panel members submit evaluations"""
    print_test("Panel Member Evaluations")
    
    if 'defense_id' not in ids:
        print_error("Missing defense_id")
        return False
    
    # Panel member evaluations
    evaluations = [
        {
            'email': 'ayesha.khan@bahria.edu.pk',
            'password': 'Ayesha123',
            'name': 'Dr. Ayesha',
            'scores': {
                'presentation_quality': 22,  # /25
                'problem_understanding': 18,  # /20
                'solution_approach': 22,      # /25
                'technical_knowledge': 13,    # /15
                'qa_performance': 13,         # /15
                'comments': 'Excellent presentation with clear problem definition and solid solution approach.',
                'recommendation': 'pass'
            },
            'expected_total': 88
        },
        {
            'email': 'bilal.hassan@bahria.edu.pk',
            'password': 'Bilal123',
            'name': 'Dr. Bilal',
            'scores': {
                'presentation_quality': 21,
                'problem_understanding': 17,
                'solution_approach': 21,
                'technical_knowledge': 12,
                'qa_performance': 14,
                'comments': 'Good presentation. Solution approach is well thought out.',
                'recommendation': 'pass'
            },
            'expected_total': 85
        },
        {
            'email': 'fatima.ali@bahria.edu.pk',
            'password': 'Fatima123',
            'name': 'Dr. Fatima',
            'scores': {
                'presentation_quality': 23,
                'problem_understanding': 19,
                'solution_approach': 23,
                'technical_knowledge': 14,
                'qa_performance': 11,
                'comments': 'Outstanding work! Very impressed with the technical depth.',
                'recommendation': 'pass'
            },
            'expected_total': 90
        }
    ]
    
    success_count = 0
    
    for eval_data in evaluations:
        # Login as panel member
        token = login_user(eval_data['email'], eval_data['password'])
        if not token:
            print_error(f"Failed to login as {eval_data['name']}")
            continue
        
        # Submit evaluation
        try:
            response = requests.post(
                f'{BASE_URL}/defenses/{ids["defense_id"]}/evaluate',
                headers={'Authorization': f'Bearer {token}'},
                json=eval_data['scores']
            )
            data = response.json()
            
            if response.status_code == 201 and data['success']:
                print_success(f"{eval_data['name']} submitted evaluation: {data['evaluation']['total_score']}/100")
                success_count += 1
            else:
                print_error(f"{eval_data['name']} evaluation failed: {data.get('error', 'Unknown')}")
        except Exception as e:
            print_error(f"Error for {eval_data['name']}: {str(e)}")
    
    return success_count == 3


def test_finalize_defense():
    """Test 4: Finalize defense with result"""
    print_test("Finalize Defense - Calculate Result")
    
    if 'coordinator' not in tokens or 'defense_id' not in ids:
        print_error("Missing coordinator token or defense_id")
        return False
    
    try:
        response = requests.post(
            f'{BASE_URL}/defenses/{ids["defense_id"]}/finalize',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Defense finalized successfully")
            print_info(f"Result: {data['result'].upper()}")
            print_info(f"Average Score: {data['average_score']}/100")
            print_info("Expected: 87.67/100 (88+85+90)/3")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_get_defense_details():
    """Test 5: Get defense details"""
    print_test("Get Defense Details")
    
    if 'proposal_id' not in ids:
        print_error("Missing proposal_id")
        return False
    
    try:
        response = requests.get(
            f'{BASE_URL}/defenses/proposal/{ids["proposal_id"]}',
            headers={'Authorization': f'Bearer {tokens.get("coordinator", "")}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            defense = data['defense']
            print_success("Defense details retrieved")
            print_info(f"Status: {defense['status']}")
            print_info(f"Result: {defense['result']}")
            print_info(f"Average Score: {defense['average_score']}/100")
            print_info(f"Panel Members: {len(defense['panel'])}")
            print_info(f"Evaluations: {len(defense['evaluations'])}")
            return True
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
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 3 (Defense) is complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed. Please review the errors above.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


def run_all_tests():
    """Run all Phase 3 defense tests"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 3 TESTING - PROPOSAL DEFENSE SCHEDULING{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Schedule defense, panel evaluation, result calculation{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    results = []
    
    # Check server health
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
    
    # Test 1: Schedule defense
    success = test_schedule_defense()
    results.append(("Schedule Defense", success))
    if not success:
        print_summary(results)
        return
    
    # Test 2: Assign panel
    success = test_assign_defense_panel()
    results.append(("Assign Defense Panel", success))
    if not success:
        print_summary(results)
        return
    
    # Test 3: Panel evaluations
    success = test_panel_member_evaluations()
    results.append(("Panel Evaluations", success))
    
    # Test 4: Finalize defense
    success = test_finalize_defense()
    results.append(("Finalize Defense", success))
    
    # Test 5: Get defense details
    success = test_get_defense_details()
    results.append(("Get Defense Details", success))
    
    # Print summary
    print_summary(results)


if __name__ == '__main__':
    run_all_tests()
