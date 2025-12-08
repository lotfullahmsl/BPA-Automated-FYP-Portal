"""
Check all proposals in database
"""
from models.proposal import Proposal
from app import app

with app.app_context():
    # Get all proposals
    all_proposals = Proposal.query.all()
    print(f'📊 Total proposals in database: {len(all_proposals)}')
    
    if len(all_proposals) == 0:
        print('\n❌ NO PROPOSALS IN DATABASE!')
        print('   You need to submit proposals first before scheduling defenses.')
    else:
        for p in all_proposals:
            print(f'\n📄 Proposal ID: {p.proposal_id}')
            print(f'   Title: {p.title}')
            print(f'   Group ID: {p.group_id}')
            print(f'   Status: {p.status}')
            print(f'   Submission Date: {p.submission_date}')
