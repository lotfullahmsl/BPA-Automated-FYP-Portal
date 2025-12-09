"""
Test script to verify thesis defense evaluation workflow
"""
import requests
import json

BASE_URL = 'http://localhost:5000/api'

# Login as coordinator
print("=" * 80)
print("1. LOGIN AS COORDINATOR")
print("=" * 80)
login_response = requests.post(f'{BASE_URL}/auth/login', json={
    'email': 'tamim@bahria.edu.pk',
    'password': 'coordinator123'
})
print(f"Status: {login_response.status_code}")
coordinator_token = login_response.json().get('token')
print(f"Token: {coordinator_token[:50]}...")

coordinator_headers = {
    'Authorization': f'Bearer {coordinator_token}',
    'Content-Type': 'application/json'
}

# Get all defenses
print("\n" + "=" * 80)
print("2. GET ALL DEFENSES")
print("=" * 80)
defenses_response = requests.get(
    f'{BASE_URL}/defenses',
    headers=coordinator_headers
)
print(f"Status: {defenses_response.status_code}")
defenses = defenses_response.json().get('defenses', [])
print(f"Total defenses: {len(defenses)}")

# Find thesis defense
thesis_defense = None
for defense in defenses:
    if defense.get('defense_type') == 'thesis':
        thesis_defense = defense
        break

if not thesis_defense:
    print("\nNo thesis defense found!")
    exit()

print(f"\nThesis Defense Found:")
print(f"  Defense ID: {thesis_defense['defense_id']}")
print(f"  Proposal ID: {thesis_defense['proposal_id']}")
print(f"  Status: {thesis_defense['status']}")
print(f"  Date: {thesis_defense['defense_date']}")

# Get defense details
print("\n" + "=" * 80)
print("3. GET THESIS DEFENSE DETAILS")
print("=" * 80)
details_response = requests.get(
    f'{BASE_URL}/defenses/{thesis_defense["defense_id"]}',
    headers=coordinator_headers
)
print(f"Status: {details_response.status_code}")
defense_details = details_response.json().get('defense', {})
print(f"Defense Type: {defense_details.get('defense_type')}")
print(f"Panel Members: {len(defense_details.get('panel', []))}")
print(f"Evaluations: {len(defense_details.get('evaluations', []))}")

# Login as supervisor
print("\n" + "=" * 80)
print("4. LOGIN AS SUPERVISOR")
print("=" * 80)
supervisor_login = requests.post(f'{BASE_URL}/auth/login', json={
    'email': 'ali@bahria.edu.pk',
    'password': 'supervisor123'
})
print(f"Status: {supervisor_login.status_code}")
supervisor_token = supervisor_login.json().get('token')
print(f"Token: {supervisor_token[:50]}...")

supervisor_headers = {
    'Authorization': f'Bearer {supervisor_token}',
    'Content-Type': 'application/json'
}

# Check if supervisor already evaluated
print("\n" + "=" * 80)
print("5. CHECK IF SUPERVISOR ALREADY EVALUATED")
print("=" * 80)
eval_check_response = requests.get(
    f'{BASE_URL}/defenses/{thesis_defense["defense_id"]}/evaluations',
    headers=supervisor_headers
)
print(f"Status: {eval_check_response.status_code}")
existing_evals = eval_check_response.json().get('evaluations', [])
print(f"Existing evaluations: {len(existing_evals)}")

if existing_evals:
    print("\nEvaluations already submitted:")
    for eval in existing_evals:
        print(f"  - Evaluator ID: {eval.get('evaluator_id')}, Score: {eval.get('total_score')}")
    print("\nSkipping evaluation submission (already evaluated)")
else:
    # Submit thesis evaluation
    print("\n" + "=" * 80)
    print("6. SUBMIT THESIS EVALUATION")
    print("=" * 80)
    evaluation_data = {
        'presentation_quality': 22,
        'problem_understanding': 18,
        'solution_approach': 23,
        'technical_knowledge': 14,
        'qa_performance': 13,
        'comments': 'Excellent thesis work. The student demonstrated strong technical skills and comprehensive understanding of the project. The documentation is thorough and well-structured.',
        'recommendation': 'pass'
    }
    
    eval_response = requests.post(
        f'{BASE_URL}/defenses/{thesis_defense["defense_id"]}/evaluate',
        json=evaluation_data,
        headers=supervisor_headers
    )
    print(f"Status: {eval_response.status_code}")
    print(f"Response: {json.dumps(eval_response.json(), indent=2)}")
    
    if eval_response.status_code == 201:
        print("\n✓ Thesis evaluation submitted successfully!")
        
        # Verify evaluation was saved
        print("\n" + "=" * 80)
        print("7. VERIFY EVALUATION WAS SAVED")
        print("=" * 80)
        verify_response = requests.get(
            f'{BASE_URL}/defenses/{thesis_defense["defense_id"]}/evaluations',
            headers=coordinator_headers
        )
        print(f"Status: {verify_response.status_code}")
        saved_evals = verify_response.json().get('evaluations', [])
        print(f"Total evaluations now: {len(saved_evals)}")
        
        if saved_evals:
            for eval in saved_evals:
                print(f"\nEvaluation:")
                print(f"  Evaluator ID: {eval.get('evaluator_id')}")
                print(f"  Total Score: {eval.get('total_score')}")
                print(f"  Recommendation: {eval.get('recommendation')}")
    else:
        print(f"\n✗ Failed to submit evaluation!")
        print(f"Error: {eval_response.json().get('error')}")

print("\n" + "=" * 80)
print("TEST COMPLETE")
print("=" * 80)
