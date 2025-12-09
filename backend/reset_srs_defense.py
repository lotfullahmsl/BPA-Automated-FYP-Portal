"""
Reset SRS Defense for Re-testing
This script will:
1. Delete existing SRS defense evaluations
2. Delete existing SRS defense records
3. Allow you to reschedule and test again
"""
import sys
sys.path.insert(0, '.')

from app import app
from models.defense import ProposalDefense, DefensePanel, DefenseEvaluation
from models.user import db

with app.app_context():
    print("\n=== RESETTING SRS DEFENSE DATA ===\n")
    
    # Get all SRS defenses
    srs_defenses = ProposalDefense.query.filter_by(defense_type='srs').all()
    
    if not srs_defenses:
        print("No SRS defenses found.")
    else:
        for defense in srs_defenses:
            print(f"Found SRS Defense ID: {defense.defense_id}")
            print(f"  Proposal ID: {defense.proposal_id}")
            print(f"  Status: {defense.status}")
            
            # Delete evaluations
            evaluations = DefenseEvaluation.query.filter_by(defense_id=defense.defense_id).all()
            for eval in evaluations:
                print(f"  Deleting evaluation from evaluator {eval.evaluator_id}")
                db.session.delete(eval)
            
            # Delete panel members
            panel_members = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
            for member in panel_members:
                print(f"  Deleting panel member {member.faculty_id}")
                db.session.delete(member)
            
            # Delete defense
            print(f"  Deleting defense {defense.defense_id}")
            db.session.delete(defense)
        
        db.session.commit()
        print(f"\n✓ Successfully deleted {len(srs_defenses)} SRS defense(s)")
    
    print("\n=== RESET COMPLETE ===")
    print("You can now reschedule SRS defense and test the workflow again.")
