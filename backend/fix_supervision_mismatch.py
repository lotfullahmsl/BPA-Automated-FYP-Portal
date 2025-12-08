"""
Fix supervision data mismatch
"""
from models.user import db, Faculty
from models.group import Group
from models.supervision import Supervision
from app import app

with app.app_context():
    print("=" * 60)
    print("FIXING SUPERVISION DATA MISMATCH")
    print("=" * 60)
    
    # Fix Group 1: Should be supervised by Faculty 6 (Ayesha Khan)
    supervision1 = Supervision.query.get(2)
    if supervision1:
        group1 = Group.query.get(supervision1.group_id)
        faculty = Faculty.query.get(supervision1.supervisor_id)
        
        if group1 and faculty and faculty.user:
            print(f"\nFixing Group {group1.group_id}:")
            print(f"  Current supervisor_id in student_groups: {group1.supervisor_id}")
            print(f"  Correct supervisor_id from supervisions: {supervision1.supervisor_id}")
            
            group1.supervisor_id = supervision1.supervisor_id
            group1.supervisor_name = f"{faculty.user.first_name} {faculty.user.last_name}"
            group1.has_supervisor = 1
            
            print(f"  ✅ Updated to: {group1.supervisor_id} ({group1.supervisor_name})")
    
    # Fix faculty load counts
    print(f"\n" + "=" * 60)
    print("FIXING FACULTY LOAD COUNTS")
    print("=" * 60)
    
    all_faculty = Faculty.query.all()
    for faculty in all_faculty:
        actual_count = Supervision.query.filter_by(supervisor_id=faculty.faculty_id).count()
        
        if faculty.current_supervision_count != actual_count:
            print(f"\nFaculty {faculty.faculty_id} ({faculty.user.first_name if faculty.user else 'Unknown'}):")
            print(f"  Current count in DB: {faculty.current_supervision_count}")
            print(f"  Actual supervision records: {actual_count}")
            
            faculty.current_supervision_count = actual_count
            print(f"  ✅ Updated to: {actual_count}")
    
    db.session.commit()
    print(f"\n" + "=" * 60)
    print("✅ ALL FIXES APPLIED!")
    print("=" * 60)
