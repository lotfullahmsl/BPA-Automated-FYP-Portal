"""
Test Student Dashboard Endpoint
Quick test to verify dashboard endpoint works
"""
import requests
import json

# Configuration
BASE_URL = "http://localhost:5000/api"

def test_student_dashboard():
    """Test student dashboard endpoint"""
    print("=" * 60)
    print("TESTING STUDENT DASHBOARD ENDPOINT")
    print("=" * 60)
    
    # Step 1: Login as student
    print("\n1. Logging in as student...")
    login_data = {
        "email": "01-131232-101@student.bahria.edu.pk",
        "password": "Aizaz@2025"
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print(f"Status: {response.status_code}")
    
    if response.status_code != 200:
        print("❌ Login failed!")
        print(response.json())
        return
    
    login_result = response.json()
    token = login_result['access_token']  # Fixed: use 'access_token' not 'token'
    print("✅ Login successful!")
    print(f"Token: {token[:50]}...")
    
    # Step 2: Get dashboard data
    print("\n2. Fetching dashboard data...")
    headers = {
        "Authorization": f"Bearer {token}"
    }
    
    response = requests.get(f"{BASE_URL}/students/dashboard", headers=headers)
    print(f"Status: {response.status_code}")
    
    if response.status_code != 200:
        print("❌ Dashboard fetch failed!")
        print(response.json())
        return
    
    dashboard_data = response.json()
    print("✅ Dashboard data fetched successfully!")
    print("\n" + "=" * 60)
    print("DASHBOARD DATA:")
    print("=" * 60)
    print(json.dumps(dashboard_data, indent=2))
    
    # Verify data structure
    print("\n" + "=" * 60)
    print("DATA VERIFICATION:")
    print("=" * 60)
    
    if dashboard_data.get('success'):
        dashboard = dashboard_data.get('dashboard', {})
        
        print(f"✅ Student: {dashboard.get('student', {}).get('name')}")
        print(f"✅ Group ID: {dashboard.get('student', {}).get('group_id')}")
        print(f"✅ Proposal Status: {dashboard.get('stats', {}).get('proposal_status')}")
        print(f"✅ Milestone Progress: {dashboard.get('stats', {}).get('milestone_progress')}%")
        print(f"✅ Total Meetings: {dashboard.get('stats', {}).get('total_meetings')}")
        print(f"✅ Logbook Entries: {dashboard.get('stats', {}).get('logbook_entries')}")
        
        if dashboard.get('supervisor'):
            print(f"✅ Supervisor: {dashboard.get('supervisor', {}).get('name')}")
        else:
            print("⚠️  No supervisor assigned")
        
        if dashboard.get('proposal'):
            print(f"✅ Proposal Title: {dashboard.get('proposal', {}).get('title')}")
        else:
            print("⚠️  No proposal submitted")
        
        print(f"\n✅ Group Members: {len(dashboard.get('group', {}).get('members', []))}")
        print(f"✅ Upcoming Meetings: {len(dashboard.get('upcoming_meetings', []))}")
        print(f"✅ Recent Logbook: {len(dashboard.get('recent_logbook', []))}")
        print(f"✅ Recent Activities: {len(dashboard.get('recent_activities', []))}")
    else:
        print("❌ Dashboard fetch failed!")
        print(dashboard_data.get('error'))

if __name__ == '__main__':
    test_student_dashboard()
