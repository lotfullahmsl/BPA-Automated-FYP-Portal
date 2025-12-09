"""
Verify SRS Defense Workflow
Check if SRS defense is properly configured and ready for testing
"""
import sys
sys.path.insert(0, '.')

from app import app
from models.defense import ProposalDefense, DefensePanel, DefenseEvaluation
from models.proposal import Proposal
from models.supervision import Supervision
from models.user import db

with app.app_context():
    print("\n" + "="*60)
    print("SRS DEFENSE WORKFLOW VERIFICATION")
    print("="*60 + "\n")
    
    # Check for groups eligible for SRS defense
    print("1. CHECKING ELIGIBLE GROUPS FOR SRS DEFENSE")
    print("-" * 60)
    
    # Groups that completed proposal defense
    proposal_defenses = ProposalDefense.query.filter_by(
        defense_type='proposal',
        status='completed'
    ).all()
    
    eligible_groups = []
    for defense in proposal_defenses:
        # Check if SRS not yet scheduled
        srs_exists = ProposalDefense.query.filter_by(
            proposal_id=defense.proposal_id,
            defense_type='srs'
        ).first()
        
        if not srs_exists:
            proposal = Proposal.query.get(defense.proposal_id)
            if proposal:
                eligible_groups.append({
                    'group_id': proposal.group_id,
                    'proposal_id': proposal.proposal_id,
                    'title': proposal.title,
                    'proposal_score': defense.average_score
                })
    
    if eligible_groups:
        print(f"✓ Found {len(eligible_groups)} group(s) eligible for SRS defense:")
        for group in eligible_groups:
            print(f"  - Group {group['group_id']}: {group['title']}")
            print(f"    Proposal Score: {group['proposal_score']}/100")
            
            # Check if group has supervisor
            supervision = Supervision.query.filter_by(
                group_id=group['group_id'],
                status='active'
            ).first()
            if supervision:
                print(f"    Supervisor: Faculty ID {supervision.supervisor_id} ✓")
            else:
                print(f"    Supervisor: NOT ASSIGNED ✗")
    else:
        print("✗ No groups eligible for SRS defense yet")
        print("  (Groups must complete Proposal Defense first)")
    
    print("\n2. CHECKING EXISTING SRS DEFENSES")
    print("-" * 60)
    
    srs_defenses = ProposalDefense.query.filter_by(defense_type='srs').all()
    
    if srs_defenses:
        for defense in srs_defenses:
            print(f"\nSRS Defense ID: {defense.defense_id}")
            print(f"  Proposal ID: {defense.proposal_id}")
            print(f"  Status: {defense.status}")
            print(f"  Date: {defense.defense_date}")
            print(f"  Location: {defense.location}")
            
            # Check panel
            panel = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
            print(f"  Panel Members: {len(panel)}")
            for member in panel:
                print(f"    - Faculty {member.faculty_id} ({member.role}) - {member.invitation_status}")
            
            # Check evaluations
            evaluations = DefenseEvaluation.query.filter_by(defense_id=defense.defense_id).all()
            print(f"  Evaluations: {len(evaluations)}")
            for eval in evaluations:
                print(f"    - Evaluator {eval.evaluator_id}: Score {eval.total_score}/100")
            
            # Check if ready to finalize
            if defense.status == 'completed' and not defense.result and len(evaluations) >= 1:
                print(f"  ✓ READY TO FINALIZE")
            elif defense.status == 'scheduled' and len(evaluations) == 0:
                print(f"  ⏳ AWAITING SUPERVISOR EVALUATION")
            elif defense.result:
                print(f"  ✓ FINALIZED: {defense.result.upper()} ({defense.average_score}/100)")
    else:
        print("No SRS defenses scheduled yet")
    
    print("\n3. WORKFLOW STATUS")
    print("-" * 60)
    
    if eligible_groups:
        print("✓ System ready for SRS defense scheduling")
        print(f"  Next step: Coordinator schedules SRS defense for eligible group(s)")
    elif srs_defenses:
        pending_eval = [d for d in srs_defenses if d.status == 'scheduled' and not d.result]
        ready_finalize = [d for d in srs_defenses if d.status == 'completed' and not d.result]
        finalized = [d for d in srs_defenses if d.result]
        
        if pending_eval:
            print(f"⏳ {len(pending_eval)} SRS defense(s) awaiting supervisor evaluation")
            print(f"  Next step: Supervisor submits evaluation")
        elif ready_finalize:
            print(f"✓ {len(ready_finalize)} SRS defense(s) ready to finalize")
            print(f"  Next step: Coordinator finalizes defense")
        elif finalized:
            print(f"✓ {len(finalized)} SRS defense(s) completed")
            print(f"  Next step: Schedule Initial Defense")
    else:
        print("⏳ No groups have completed Proposal Defense yet")
        print("  Next step: Complete Proposal Defense first")
    
    print("\n" + "="*60)
    print("VERIFICATION COMPLETE")
    print("="*60 + "\n")
