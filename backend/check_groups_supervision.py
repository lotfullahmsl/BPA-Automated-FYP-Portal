"""
Check groups and their supervision status
"""
from models.user import db, Student
from models.group import Group
from models.proposal import Proposal
from models.supervision import Supervision
from app import app

with app.app_context():
    print("=" * 60)
    print("GROUPS AND SUPERVISION STATUS")
    print("=" * 60)
    
    # Get all groups
    groups = Group.query.all()
    print(f"\n📊 Total groups: {len(groups)}\n")
    
    for group in groups:
        print(f"Group ID: {group.group_id}")
        print(f"  Group Name: {group.group_name or 'Unnamed'}")
        print(f"  Members: {group.current_member_count}/{group.max_members}")
        print(f"  Has Supervisor: {group.has_supervisor}")
        print(f"  Supervisor ID: {group.supervisor_id}")
        print(f"  Supervisor Name: {group.supervisor_name}")
        
        # Check proposal
        proposal = Proposal.query.filter_by(group_id=group.group_id).first()
        if proposal:
            print(f"  Proposal: {proposal.title} ({proposal.status})")
        else:
            print(f"  Proposal: None")
        
        # Check supervision
        supervision = Supervision.query.filter_by(group_id=group.group_id).first()
        if supervision:
            print(f"  Supervision: Yes (ID: {supervision.supervision_id})")
        else:
            print(f"  Supervision: No")
        
        # Get students
        students = Student.query.filter_by(group_id=group.group_id).all()
        print(f"  Students:")
        for student in students:
            if student.user:
                print(f"    - {student.user.first_name} {student.user.last_name} ({student.registration_number})")
        
        print("-" * 60)
    
    # Check for approved proposals without supervisors
    print("\n" + "=" * 60)
    print("APPROVED PROPOSALS WITHOUT SUPERVISORS")
    print("=" * 60)
    
    unassigned = db.session.query(Group).join(
        Proposal, Group.group_id == Proposal.group_id
    ).filter(
        Proposal.status == 'approved',
        Group.has_supervisor == 0
    ).all()
    
    print(f"\n📊 Total unassigned groups: {len(unassigned)}\n")
    
    for group in unassigned:
        proposal = Proposal.query.filter_by(group_id=group.group_id).first()
        print(f"✅ Group {group.group_id}: {proposal.title if proposal else 'No title'}")
        print(f"   has_supervisor = {group.has_supervisor}")
        print(f"   supervisor_id = {group.supervisor_id}")
