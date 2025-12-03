"""
Phase 4 Testing Script (Guide's Phase 4)
Tests supervisor assignment and progress monitoring

User Flow Testing:
- Dr. Tamim assigns Dr. Amna as supervisor
- Dr. Amna creates project milestones
- Students submit progress reports
- Dr. Amna provides feedback
- Schedule and conduct meetings
- Track overall progress

Run: python test_phase4_supervision.py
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
    """Create Phase 4 tables"""
    print_test("Database Setup - Creating Phase 4 Tables")
    
    try:
        from app import create_app
        from models.user import db
        import models.supervision
        
        app = create_app('development')
        
        with app.app_context():
            # Create Phase 4 tables
            db.create_all()
            print_success("Phase 4 tables created successfully")
            
            # List tables
            from sqlalchemy import inspect
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            
            phase4_tables = ['supervisions', 'milestones', 'progress_reports', 'meetings']
            
            print_info("Phase 4 tables:")
            for table in phase4_tables:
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
            print_info(f"Phases: {', '.join(data['phases'].keys())}")
            return True
        else:
            print_error("Server health check failed")
            return False
    except Exception as e:
        print_error(f"Cannot connect to server: {str(e)}")
        print_info("Please start the server: python app.py")
        return False


def test_assign_supervisor():
    """Test 1: Assign supervisor to group"""
    print_test("Assign Supervisor - Dr. Amna")
    
    # Login as coordinator
    token = login_user('tamim.khan@bahria.edu.pk', 'Tamim123')
    if not token:
        print_error("Failed to login as coordinator")
        return False
    
    tokens['coordinator'] = token
    
    # Get approved proposal (after defense pass)
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/proposals?status=approved',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] > 0:
            proposal = data['proposals'][0]
            ids['group_id'] = proposal['group_id']
            print_info(f"Found approved proposal for group {ids['group_id']}")
        else:
            print_error("No approved proposals found. Run test_phase3_defense.py first!")
            return False
    except Exception as e:
        print_error(f"Error getting proposals: {str(e)}")
        return False
    
    # Get faculty list
    try:
        response = requests.get(
            f'{BASE_URL}/coordinator/faculty',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success'] and data['count'] > 0:
            # Use first faculty member as supervisor
            ids['supervisor_id'] = data['faculty'][0]['faculty_id']
            print_info(f"Selected supervisor: {data['faculty'][0]['name']}")
        else:
            print_error("No faculty members found")
            return False
    except Exception as e:
        print_error(f"Error getting faculty: {str(e)}")
        return False
    
    # Assign supervisor
    try:
        response = requests.post(
            f'{BASE_URL}/supervisor/assign',
            headers={'Authorization': f'Bearer {token}'},
            json={
                'group_id': ids['group_id'],
                'supervisor_id': ids['supervisor_id']
            }
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Supervisor assigned successfully")
            ids['supervision_id'] = data['supervision']['supervision_id']
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_supervisor_login():
    """Test 2: Supervisor login and view groups"""
    print_test("Supervisor Login - View Groups")
    
    # Login as supervisor
    token = login_user('ayesha.khan@bahria.edu.pk', 'Ayesha123')
    if not token:
        token = login_user('amna.tariq@bahria.edu.pk', 'Amna123')
    
    if not token:
        print_error("Failed to login as supervisor")
        return False
    
    tokens['supervisor'] = token
    
    # Get supervised groups
    try:
        response = requests.get(
            f'{BASE_URL}/supervisor/my-groups',
            headers={'Authorization': f'Bearer {token}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success(f"Retrieved {data['count']} supervised groups")
            if data['count'] > 0:
                group = data['groups'][0]
                print_info(f"Group ID: {group['supervision']['group_id']}")
                print_info(f"Project: {group['proposal']['title'][:50]}...")
                print_info(f"Progress: {group['progress']['progress_percentage']}%")
                return True
            else:
                print_error("No supervised groups found")
                return False
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_create_milestones():
    """Test 3: Create project milestones"""
    print_test("Create Milestones")
    
    if 'supervisor' not in tokens or 'group_id' not in ids:
        print_error("Missing supervisor token or group_id")
        return False
    
    # Create 3 milestones
    milestones = [
        {
            'title': 'Requirements Analysis',
            'description': 'Complete requirements gathering and documentation',
            'deliverables': 'SRS Document, Use Case Diagrams',
            'deadline': (datetime.now() + timedelta(days=14)).isoformat()
        },
        {
            'title': 'System Design',
            'description': 'Design system architecture and database schema',
            'deliverables': 'Design Document, ER Diagrams, Class Diagrams',
            'deadline': (datetime.now() + timedelta(days=28)).isoformat()
        },
        {
            'title': 'Implementation Phase 1',
            'description': 'Implement core features',
            'deliverables': 'Working prototype, Source code',
            'deadline': (datetime.now() + timedelta(days=42)).isoformat()
        }
    ]
    
    created_count = 0
    
    for milestone_data in milestones:
        milestone_data['group_id'] = ids['group_id']
        
        try:
            response = requests.post(
                f'{BASE_URL}/milestones',
                headers={'Authorization': f'Bearer {tokens["supervisor"]}'},
                json=milestone_data
            )
            data = response.json()
            
            if response.status_code == 201 and data['success']:
                print_success(f"Created: {milestone_data['title']}")
                if created_count == 0:
                    ids['milestone_id'] = data['milestone']['milestone_id']
                created_count += 1
            else:
                print_error(f"Failed to create {milestone_data['title']}: {data.get('error', 'Unknown')}")
        except Exception as e:
            print_error(f"Error creating milestone: {str(e)}")
    
    return created_count == 3


def test_submit_progress_report():
    """Test 4: Student submits progress report"""
    print_test("Submit Progress Report - Ahmed")
    
    # Login as student
    token = login_user('01-131-192-036@student.bahria.edu.pk', 'Ahmed123')
    if not token:
        print_error("Failed to login as student")
        return False
    
    tokens['student'] = token
    
    # Submit progress report
    report_data = {
        'group_id': ids['group_id'],
        'report_period_start': (datetime.now() - timedelta(days=7)).date().isoformat(),
        'report_period_end': datetime.now().date().isoformat(),
        'work_completed': 'Completed requirements gathering. Interviewed stakeholders and documented functional requirements. Created use case diagrams.',
        'challenges_faced': 'Some stakeholders were not available for interviews initially.',
        'next_steps': 'Finalize SRS document and start system design phase.',
        'hours_spent': 25
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/progress/reports',
            headers={'Authorization': f'Bearer {token}'},
            json=report_data
        )
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success("Progress report submitted")
            ids['report_id'] = data['report']['report_id']
            print_info(f"Report ID: {ids['report_id']}")
            print_info(f"Hours spent: {report_data['hours_spent']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_supervisor_feedback():
    """Test 5: Supervisor provides feedback"""
    print_test("Supervisor Feedback - Dr. Amna")
    
    if 'supervisor' not in tokens or 'report_id' not in ids:
        print_error("Missing supervisor token or report_id")
        return False
    
    feedback_data = {
        'feedback': 'Excellent progress! Requirements are well documented. Keep up the good work.',
        'rating': 5
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/progress/reports/{ids["report_id"]}/feedback',
            headers={'Authorization': f'Bearer {tokens["supervisor"]}'},
            json=feedback_data
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Feedback provided successfully")
            print_info(f"Rating: {feedback_data['rating']}/5 stars")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_submit_milestone():
    """Test 6: Student submits milestone"""
    print_test("Submit Milestone - Requirements Analysis")
    
    if 'student' not in tokens or 'milestone_id' not in ids:
        print_error("Missing student token or milestone_id")
        return False
    
    submission_data = {
        'submission_notes': 'Completed SRS document with all functional and non-functional requirements. Use case diagrams attached.'
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/milestones/{ids["milestone_id"]}/submit',
            headers={'Authorization': f'Bearer {tokens["student"]}'},
            json=submission_data
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Milestone submitted for review")
            print_info(f"Status: {data['milestone']['status']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_approve_milestone():
    """Test 7: Supervisor approves milestone"""
    print_test("Approve Milestone - Dr. Amna")
    
    if 'supervisor' not in tokens or 'milestone_id' not in ids:
        print_error("Missing supervisor token or milestone_id")
        return False
    
    approval_data = {
        'feedback': 'Well done! Requirements are comprehensive and clearly documented. Approved to proceed to design phase.'
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/milestones/{ids["milestone_id"]}/approve',
            headers={'Authorization': f'Bearer {tokens["supervisor"]}'},
            json=approval_data
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            print_success("Milestone approved")
            print_info(f"Status: {data['milestone']['status']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_schedule_meeting():
    """Test 8: Schedule supervisor meeting"""
    print_test("Schedule Meeting")
    
    if 'supervisor' not in tokens or 'group_id' not in ids or 'supervisor_id' not in ids:
        print_error("Missing required data")
        return False
    
    meeting_data = {
        'group_id': ids['group_id'],
        'supervisor_id': ids['supervisor_id'],
        'meeting_date': (datetime.now() + timedelta(days=3)).isoformat(),
        'duration_minutes': 60,
        'location': 'Room 301, CS Department',
        'agenda': 'Discuss design phase approach and review requirements document'
    }
    
    try:
        response = requests.post(
            f'{BASE_URL}/meetings',
            headers={'Authorization': f'Bearer {tokens["supervisor"]}'},
            json=meeting_data
        )
        data = response.json()
        
        if response.status_code == 201 and data['success']:
            print_success("Meeting scheduled")
            ids['meeting_id'] = data['meeting']['meeting_id']
            print_info(f"Date: {meeting_data['meeting_date'][:10]}")
            print_info(f"Location: {meeting_data['location']}")
            return True
        else:
            print_error(f"Failed: {data.get('error', 'Unknown error')}")
            return False
    except Exception as e:
        print_error(f"Test error: {str(e)}")
        return False


def test_progress_dashboard():
    """Test 9: View progress dashboard"""
    print_test("Progress Dashboard")
    
    if 'group_id' not in ids:
        print_error("Missing group_id")
        return False
    
    try:
        response = requests.get(
            f'{BASE_URL}/progress/dashboard/group/{ids["group_id"]}',
            headers={'Authorization': f'Bearer {tokens.get("supervisor", tokens.get("coordinator"))}'}
        )
        data = response.json()
        
        if response.status_code == 200 and data['success']:
            dashboard = data['dashboard']
            print_success("Dashboard retrieved")
            print_info(f"Milestones: {dashboard['milestones']['completed']}/{dashboard['milestones']['total']} completed")
            print_info(f"Progress: {dashboard['milestones']['progress_percentage']}%")
            print_info(f"Reports: {dashboard['reports']['total']} submitted")
            if dashboard['reports']['average_rating']:
                print_info(f"Average Rating: {dashboard['reports']['average_rating']}/5 stars")
            print_info(f"Project Health: {dashboard['health']}")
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
        print(f"{GREEN}✅ ALL TESTS PASSED! Phase 4 (Supervision) is complete!{RESET}")
    else:
        print(f"{RED}❌ Some tests failed. Please review the errors above.{RESET}")
    
    print(f"{BLUE}{'='*60}{RESET}\n")


def run_all_tests():
    """Run all Phase 4 tests"""
    print(f"\n{BLUE}{'='*60}{RESET}")
    print(f"{BLUE}PHASE 4 TESTING - SUPERVISOR ALLOCATION & MONITORING{RESET}")
    print(f"{BLUE}{'='*60}{RESET}")
    print(f"{YELLOW}User Flow: Supervisor assignment, milestones, progress tracking{RESET}")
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
    
    # Test 1: Assign supervisor
    success = test_assign_supervisor()
    results.append(("Assign Supervisor", success))
    if not success:
        print_summary(results)
        return
    
    # Test 2: Supervisor login
    success = test_supervisor_login()
    results.append(("Supervisor Login", success))
    if not success:
        print_summary(results)
        return
    
    # Test 3: Create milestones
    success = test_create_milestones()
    results.append(("Create Milestones", success))
    
    # Test 4: Submit progress report
    success = test_submit_progress_report()
    results.append(("Submit Progress Report", success))
    
    # Test 5: Supervisor feedback
    success = test_supervisor_feedback()
    results.append(("Supervisor Feedback", success))
    
    # Test 6: Submit milestone
    success = test_submit_milestone()
    results.append(("Submit Milestone", success))
    
    # Test 7: Approve milestone
    success = test_approve_milestone()
    results.append(("Approve Milestone", success))
    
    # Test 8: Schedule meeting
    success = test_schedule_meeting()
    results.append(("Schedule Meeting", success))
    
    # Test 9: Progress dashboard
    success = test_progress_dashboard()
    results.append(("Progress Dashboard", success))
    
    # Print summary
    print_summary(results)


if __name__ == '__main__':
    run_all_tests()
