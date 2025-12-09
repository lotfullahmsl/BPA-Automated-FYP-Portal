"""
Test Sequential Defense Eligibility with Supervisor Evaluations

This script tests the complete workflow:
1. SRS Defense completed
2. Supervisor Evaluation #1 submitted → Initial Defense eligible
3. Initial Defense completed
4. Supervisor Evaluation #2 submitted → Midterm Defense eligible
5. Midterm Defense completed
6. Supervisor Evaluation #3 submitted → Final Defense eligible
"""
import requests
import json

BASE_URL = 'http://localhost:5000/api'

# Login as coordinator
def login_coordinator():
    response = requests.post(f'{BASE_URL}/auth/login', json={
        'email': 'tamim.ahmed@bahria.edu.pk',
        'password': 'Tamim123'
    })
    if response.status_code == 200:
        data = response.json()
        return data['token']
    else:
        print(f"Login failed: {response.json()}")
        return None

# Check eligible groups for each defense type
def check_eligible_groups(token, defense_type):
    headers = {'Authorization': f'Bearer {token}'}
    response = requests.get(f'{BASE_URL}/defenses/eligible-groups/{defense_type}', headers=headers)
    
    if response.status_code == 200:
        data = response.json()
        print(f"\n{'='*60}")
        print(f"ELIGIBLE GROUPS FOR {defense_type.upper()} DEFENSE")
        print(f"{'='*60}")
        print(f"Count: {data['count']}")
        
        if data['count'] > 0:
            for group in data['groups']:
                print(f"\nGroup ID: {group['group_id']}")
                print(f"Title: {group['title']}")
                print(f"Domain: {group['domain']}")
                
                # Show previous scores
                if 'proposal_defense_score' in group:
                    print(f"Proposal Defense: {group['proposal_defense_score']}% ({group['proposal_defense_result']})")
                if 'srs_score' in group:
                    print(f"SRS Defense: {group['srs_score']}% ({group['srs_result']})")
                if 'supervisor_eval_1' in group:
                    print(f"Supervisor Evaluation #1: {group['supervisor_eval_1']}/5")
                if 'initial_defense_score' in group:
                    print(f"Initial Defense: {group['initial_defense_score']}% ({group['initial_defense_result']})")
                if 'supervisor_eval_2' in group:
                    print(f"Supervisor Evaluation #2: {group['supervisor_eval_2']}/5")
                if 'midterm_defense_score' in group:
                    print(f"Midterm Defense: {group['midterm_defense_score']}% ({group['midterm_defense_result']})")
                if 'supervisor_eval_3' in group:
                    print(f"Supervisor Evaluation #3: {group['supervisor_eval_3']}/5")
        else:
            print("\nNo groups eligible yet.")
            print(f"Requirements for {defense_type}:")
            if defense_type == 'proposal':
                print("  - Proposal must be approved")
            elif defense_type == 'srs':
                print("  - Proposal defense must be completed")
            elif defense_type == 'initial':
                print("  - SRS defense must be completed")
                print("  - Supervisor Evaluation #1 must be submitted")
            elif defense_type == 'midterm':
                print("  - Initial defense must be completed")
                print("  - Supervisor Evaluation #2 must be submitted")
            elif defense_type == 'final':
                print("  - Midterm defense must be completed")
                print("  - Supervisor Evaluation #3 must be submitted")
    else:
        print(f"\nError checking {defense_type}: {response.json()}")

def main():
    print("="*60)
    print("SEQUENTIAL DEFENSE ELIGIBILITY TEST")
    print("="*60)
    
    # Login
    token = login_coordinator()
    if not token:
        print("Failed to login")
        return
    
    print("\n✓ Logged in as Coordinator (Dr. Tamim Ahmed)")
    
    # Check eligibility for all defense types
    defense_types = ['proposal', 'srs', 'initial', 'midterm', 'final']
    
    for defense_type in defense_types:
        check_eligible_groups(token, defense_type)
    
    print("\n" + "="*60)
    print("TEST COMPLETE")
    print("="*60)
    print("\nNOTE: Groups will only appear if they meet ALL requirements:")
    print("  - Previous defense completed")
    print("  - Required supervisor evaluation submitted (for initial/midterm/final)")
    print("\nThis ensures sequential progression through the FYP workflow.")

if __name__ == '__main__':
    main()
