"""
Check approved proposals and their defense status
"""
from models.proposal import Proposal
from models.defense import ProposalDefense
from app import app

with app.app_context():
    # Get all approved proposals
    approved = Proposal.query.filter_by(status='approved').all()
    print(f'📊 Total APPROVED proposals: {len(approved)}')
    
    for p in approved:
        print(f'\n✅ Proposal ID: {p.proposal_id}')
        print(f'   Title: {p.title}')
        print(f'   Group ID: {p.group_id}')
        print(f'   Status: {p.status}')
        
        # Check if defense exists
        defense = ProposalDefense.query.filter_by(proposal_id=p.proposal_id).first()
        if defense:
            print(f'   ⚔️ Defense: {defense.defense_type} - {defense.status}')
        else:
            print(f'   ❌ No defense scheduled - SHOULD APPEAR IN UNSCHEDULED')
