"""
Test Phase 10: Student Dashboard
Tests the dynamic student dashboard endpoint
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_student_dashboard():
    """Test student dashboard endpoint"""
    print("\n" + "="*80)
    print("PHASE 10: STUDENT DASHBOARD TEST")
    print("="*80)
    
    # Login as student
    print("\n1. Login as Student (Ahmed)...")
    login_data = {
        "email": "01-131232-101@student.bahria.edu.pk",
        "password": "Aizaz@2025"
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print(f"Status: {response.status_code}")
    
    if response.status_code != 200:
        print(f"❌ Login failed: {response.json()}")
        return
    
    result = response.json()
    token = result['token']
    print(f"✅ Login successful")
    print(f"Token: {token[:50]}...")
    
    # Get student dashboard
    print("\n2. Fetching Student Dashboard...")
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    response = requests.get(f"{BASE_URL}/students/dashboard", headers=headers)
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        dashboard = response.json()
        print(f"✅ Dashboard fetched successfully")
        print(f"\n📊 DASHBOARD DATA:")
        print(f"   Student: {dashboard['dashboard']['student']['name']}")
        print(f"   Group ID: {dashboard['dashboard']['student']['group_id']}")
        print(f"   Group Name: {dashboard['dashboard']['group']['group_name']}")
        print(f"   Group Members: {len(dashboard['dashboard']['group']['members'])}")
        
        if dashboard['dashboard']['proposal']:
            print(f"\n   📄 Proposal:")
            print(f"      Title: {dashboard['dashboard']['proposal']['title']}")
            print(f"      Status: {dashboard['dashboard']['proposal']['status']}")
        
        if dashboard['dashboard']['supervisor']:
            print(f"\n   👨‍🏫 Supervisor:")
            print(f"      Name: {dashboard['dashboard']['supervisor']['name']}")
            print(f"      Email: {dashboard['dashboard']['supervisor']['email']}")
        
        print(f"\n   📈 Statistics:")
        stats = dashboard['dashboard']['stats']
        print(f"      Proposal Status: {stats['proposal_status']}")
        print(f"      Milestones: {stats['completed_milestones']}/{stats['total_milestones']} ({stats['milestone_progress']}%)")
        print(f"      Total Meetings: {stats['total_meetings']}")
        print(f"      Logbook Entries: {stats['logbook_entries']}")
        print(f"      Defenses: {stats['completed_defenses']}/{stats['total_defenses']}")
        
        print(f"\n   📅 Upcoming Meetings: {len(dashboard['dashboard']['upcoming_meetings'])}")
        for meeting in dashboard['dashboard']['upcoming_meetings']:
            print(f"      - {meeting['title']} on {meeting['date']} at {meeting['time']}")
        
        print(f"\n   📝 Recent Logbook: {len(dashboard['dashboard']['recent_logbook'])}")
        for entry in dashboard['dashboard']['recent_logbook']:
            print(f"      - {entry['title']} ({entry['status']})")
        
        if dashboard['dashboard']['next_defense']:
            print(f"\n   🎯 Next Defense:")
            defense = dashboard['dashboard']['next_defense']
            print(f"      Type: {defense['defense_type']}")
            print(f"      Date: {defense['date']} at {defense['time']}")
            print(f"      Location: {defense['location']}")
        
        print(f"\n   🔔 Recent Activities: {len(dashboard['dashboard']['recent_activities'])}")
        for activity in dashboard['dashboard']['recent_activities']:
            print(f"      - {activity['message']} ({activity['date']})")
        
        print(f"\n✅ Student Dashboard Test PASSED")
    else:
        print(f"❌ Dashboard fetch failed: {response.json()}")

if __name__ == "__main__":
    test_student_dashboard()
