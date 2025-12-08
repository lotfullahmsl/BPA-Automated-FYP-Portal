"""
Test logbook endpoints
"""
import requests
import json

BASE_URL = 'http://localhost:5000/api'

# Test credentials
SUPERVISOR_EMAIL = 'ayesha.khan@bahria.edu.pk'
SUPERVISOR_PASSWORD = 'supervisor123'

def login_supervisor():
    """Login as supervisor"""
    response = requests.post(f'{BASE_URL}/auth/login', json={
        'email': SUPERVISOR_EMAIL,
        'password': SUPERVISOR_PASSWORD
    })
    
    if response.status_code == 200:
        data = response.json()
        print(f"✓ Login successful: {data['user']['first_name']} {data['user']['last_name']}")
        print(f"  Faculty ID: {data['user'].get('faculty_id')}")
        return data['token'], data['user']
    else:
        print(f"✗ Login failed: {response.json()}")
        return None, None

def get_supervisor_logbook_entries(token, faculty_id):
    """Get logbook entries for supervisor"""
    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get(f'{BASE_URL}/logbook/supervisor/{faculty_id}', headers=headers)
    
    print(f"\n📋 GET /api/logbook/supervisor/{faculty_id}")
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"✓ Success: {data['count']} entries found")
        if data['entries']:
            for entry in data['entries']:
                print(f"  - Entry {entry['entry_id']}: Group {entry['group_id']}, Status: {entry['status']}")
        else:
            print("  No logbook entries found")
        return data
    else:
        print(f"✗ Failed: {response.json()}")
        return None

def main():
    print("=" * 60)
    print("LOGBOOK ENDPOINTS TEST")
    print("=" * 60)
    
    # Login
    token, user = login_supervisor()
    if not token:
        return
    
    faculty_id = user.get('faculty_id')
    if not faculty_id:
        print("✗ No faculty_id found in user data")
        return
    
    # Get logbook entries
    get_supervisor_logbook_entries(token, faculty_id)
    
    print("\n" + "=" * 60)
    print("TEST COMPLETE")
    print("=" * 60)

if __name__ == '__main__':
    main()
