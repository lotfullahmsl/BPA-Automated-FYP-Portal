"""
Check all supervision records
"""
from models.user import db, Faculty
from models.supervision import Supervision
from models.proposal import Proposal
from app import app

with app.app_context():
    print("=" * 60)
    print("ALL SUPERVISION RECORDS")
    print("=" * 60)
    
    supervisions = Supervision.query.all()
    print(f"\n📊 Total supervisions: {len(supervisions)}\n")
    
    for supervision in supervisions:
        print(f"Supervision ID: {supervision.supervision_id}")
        print(f"  Group ID: {supervision.group_id}")
        print(f"  Supervisor ID: {supervision.supervisor_id}")
        
        # Get supervisor
        faculty = Faculty.query.get(supervision.supervisor_id)
        if faculty and faculty.user:
            print(f"  Supervisor: {faculty.user.first_name} {faculty.user.last_name}")
        
        # Get proposal
        proposal = Proposal.query.filter_by(group_id=supervision.group_id).first()
        if proposal:
            print(f"  Project: {proposal.title}")
        else:
            print(f"  Project: No proposal")
        
        print(f"  Status: {supervision.status}")
        print(f"  Assigned: {supervision.assigned_date}")
        print("-" * 60)
