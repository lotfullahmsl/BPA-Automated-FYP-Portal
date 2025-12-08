"""
Fix Group 2 supervisor status - reset to unassigned
"""
from models.group import Group
from models.user import db
from app import app

with app.app_context():
    # Get Group 2
    group = Group.query.get(2)
    
    if group:
        print(f"Group 2 BEFORE fix:")
        print(f"  has_supervisor: {group.has_supervisor}")
        print(f"  supervisor_id: {group.supervisor_id}")
        print(f"  supervisor_name: {group.supervisor_name}")
        
        # Reset supervisor status
        group.has_supervisor = 0
        group.supervisor_id = None
        group.supervisor_name = None
        group.supervisor_assigned_at = None
        
        db.session.commit()
        
        print(f"\nGroup 2 AFTER fix:")
        print(f"  has_supervisor: {group.has_supervisor}")
        print(f"  supervisor_id: {group.supervisor_id}")
        print(f"  supervisor_name: {group.supervisor_name}")
        
        print(f"\n✅ Group 2 is now available for supervisor assignment!")
    else:
        print("❌ Group 2 not found")
