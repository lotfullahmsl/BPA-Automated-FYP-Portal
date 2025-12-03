"""
Phase 8 Testing Script
Tests multiple defense sessions (Initial, Midterm, Final)

User Flow Testing:
- Schedule Initial Defense (Jan 2026) - 30% weight
- Schedule Midterm Defense (Mar 2026) - 30% weight
- Schedule Final Defense (May 2026) - 40% weight
- Panel evaluations for each defense
- Calculate weighted average

Run: python test_phase8_defenses.py
"""
import requests
import json
from datetime import datetime, timedelta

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
    """Get proposal ID for testing"""
    print_test("Setup - Get Proposal ID")
    
    token = login_user('tamim.khan@bahria.edu.pk', 'Tamim123')
    if not token:
        return False
    
    tokens['coordinator'] = token
    
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/proposals?status=approved',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] > 0:
            proposal = data['proposals'][0]
            ids['proposal_id'] = proposal['proposal_id']
            ids['group_id'] = proposal['group_id']
            print_success(f"Found proposal ID: {ids['proposal_id']}")
            return True
        else:
            print_error("No approved proposals found")
            return False
    except Exception as e:
        print_error(f"Error: {str(e)}")
        return False


def schedule_defense_session(defense_type, date_offset, weight):
    """Helper to schedule a defense"""
    defense_date = datetime.now() + timedelta(days=date_offset)
    
    defense_data = {
        'proposal_id': ids['proposal_id'],
        'defense_type': defense_type,
        'defense_date': defense_date.date().isoformat(),
        'defense_time': '10:00',
        'location': f'Room D-{200 + date_offset}',
        'duration_minutes': 90 if defense_type == 'final' else 60
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/defenses/schedule',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'},
            json=defense_data
        )
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success(f"{defense_type.title()} defense scheduled")
            print_info(f"  Date: {defense_date.strftime('%B %d, %Y')}")
            print_info(f"  Weight: {weight}%")
            return data['defense']['defense_id']
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return None
    except Exception as e:
        print_error(f"Error: {str(e)}")
        return None


def test_schedule_all_defenses():
    """Test 1: Schedule all three defense sessions"""
    print_test("Schedule Multiple Defense Sessions")
    
    # Initial Defense (30 days from now, 30% weight)
    defense_id = schedule_defense_session('initial', 30, 30)
    if defense_id:
        ids['initial_defense_id'] = defense_id
    else:
        return False
    
    # Midterm Defense (90 days from now, 30% weight)
    defense_id = schedule_defense_session('midterm', 90, 30)
    if defense_id:
        ids['midterm_defense_id'] = defense_id
    else:
        return False
    
    # Final Defense (150 days from now, 40% weight)
    defense_id = schedule_defense_session('final', 150, 40)
    if defense_id:
        ids['final_defense_id'] = defense_id
    else:
        return False
    
    print_success("All three defense sessions scheduled!")
    return True


def assign_and_evaluate_defense(defense_id, defense_name, scores):
    """Helper to assign panel and evaluate"""
    # Get faculty
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/faculty',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] >= 3:
            faculty_list = data['faculty'][:3]
            panel_members = [
                {'faculty_id': f['faculty_id'], 'role': 'chair' if i == 0 else 'member'}
                for i, f in enumerate(faculty_list)
            ]
        else:
            print_error("Not enough faculty")
            return False
    except Exception as e:
        print_error(f"Error getting faculty: {str(e)}")
        return False
    
    # Assign panel
    try:
        response = requests.post(
            f'{BASE_URL}/defenses/{defense_id}/assign-panel',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'},
            json={'panel_members': panel_members}
        )
        data = response.json()
        
        if response.status_code != 200 or not data['success']:
            print_error(f"Panel assignment failed: {data.get('error', 'Unknown')}")
            return False
    except Exception as e:
        print_error(f"Error assigning panel: {str(e)}")
        return False
    
    # Submit evaluations
    faculty_emails = [
        ('ayesha.khan@bahria.edu.pk', 'Ayesha123'),
        ('bilal.hassan@bahria.edu.pk', 'Bilal123'),
        ('fatima.ali@bahria.edu.pk', 'Fatima123')
    ]
    
    for i, (email, password) in enumerate(faculty_emails):
        token = login_user(email, password)
        if not token:
            continue
        
        try:
            response = requests.post(
                f'{BASE_URL}/defenses/{defense_id}/evaluate',
                headers={'Authorization': f'Bearer {token}'},
                json=scores[i]
            )
            data = response.json()
            
            if response.status_code == 201 and data['success']:
                print_info(f"  Evaluation {i+1}: {data['evaluation']['total_score']}/100")
        except:
            pass
    
    # Finalize
    try:
        response = requests.post(
            f'{BASE_URL}/defenses/{defense_id}/finalize',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"{defense_name} completed: {data['average_score']}/100")
            return True
    except:
        pass
    
    return False


def test_initial_defense():
    """Test 2: Initial Defense"""
    print_test("Initial Defense - January 2026 (30% weight)")
    
    scores = [
        {'presentation_quality': 20, 'problem_understanding': 16, 'solution_approach': 20, 'technical_knowledge': 12, 'qa_performance': 12, 'recommendation': 'pass'},
        {'presentation_quality': 19, 'problem_understanding': 15, 'solution_approach': 19, 'technical_knowledge': 11, 'qa_performance': 11, 'recommendation': 'pass'},
        {'presentation_quality': 21, 'problem_understanding': 17, 'solution_approach': 21, 'technical_knowledge': 13, 'qa_performance': 13, 'recommendation': 'pass'}
    ]
    
    return assign_and_evaluate_defense(ids['initial_defense_id'], 'Initial Defense', scores)


def test_midterm_defense():
    """Test 3: Midterm Defense"""
    print_test("Midterm Defense - March 2026 (30% weight)")
    
    scores = [
        {'presentation_quality': 22, 'problem_understanding': 17, 'solution_approach': 22, 'technical_knowledge': 13, 'qa_performance': 13, 'recommendation': 'pass'},
        {'presentation_quality': 21, 'problem_understanding': 16, 'solution_approach': 21, 'technical_knowledge': 12, 'qa_performance': 12, 'recommendation': 'pass'},
        {'presentation_quality': 23, 'problem_understanding': 18, 'solution_approach': 23, 'technical_knowledge': 14, 'qa_performance': 14, 'recommendation': 'pass'}
    ]
    
    return assign_and_evaluate_defense(ids['midterm_defense_id'], 'Midterm Defense', scores)


def test_final_defense():
    """Test 4: Final Defense"""
    print_test("Final Defense - May 2026 (40% weight)")
    
    scores = [
        {'presentation_quality': 23, 'problem_understanding': 18, 'solution_approach': 23, 'technical_knowledge': 14, 'qa_performance': 14, 'recommendation': 'pass'},
        {'presentation_quality': 22, 'problem_understanding': 17, 'solution_approach': 22, 'technical_knowledge': 13, 'qa_performance': 13, 'recommendation': 'pass'},
        {'presentation_quality': 24, 'problem_understanding': 19, 'solution_approach': 24, 'technical_knowledge': 14, 'qa_performance': 14, 'recommendation': 'pass'}
    ]
    
    return assign_and_evaluate_defense(ids['final_defense_id'], 'Final Defense', scores)


def test_defense_summary():
    """Test 5: Get defense summary with weighted average"""
    print_test("Defense Summary - Weighted Average")
    
    try:
        response = requests.get(
            f'{BASE_URL}/defenses/group/{ids["group_id"]}/summary',
            headers={'Authorization': f'Bearer {tokens["coordinator"]}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            summary = data['summary']
            print_success("Defense summary retrieved")
            
            if summary['initial_defense']:
                print_info(f"Initial: {summary['initial_defense']['score']}/100 (30% weight)")
            if summary['midterm_defense']:
                print_info(f"Midterm: {summary['midterm_defense']['score']}/100 (30% weight)")
            if summary['final_defense']:
                print_info(f"Final: {summary['final_defense']['score']}/100 (40% weight)")
            
            if summary['weighted_average']:
                print_success(f"Weighted Average: {summary['weighted_average']}/100")
            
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
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 8 is complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


def run_all_tests():
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 8 TESTING - MULTIPLE DEFENSE SESSIONS{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Initial (30%) + Midterm (30%) + Final (40%){RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    
    results = []
    
    if not test_server_health():
        return
    results.append(("Server Health", True))
    
    if not setup_test_data():
        return
    results.append(("Setup", True))
    
    success = test_schedule_all_defenses()
    results.append(("Schedule Defenses", success))
    if not success:
        print_summary(results)
        return
    
    success = test_initial_defense()
    results.append(("Initial Defense", success))
    
    success = test_midterm_defense()
    results.append(("Midterm Defense", success))
    
    success = test_final_defense()
    results.append(("Final Defense", success))
    
    success = test_defense_summary()
    results.append(("Defense Summary", success))
    
    print_summary(results)


if __name__ == '__main__':
    run_all_tests()
