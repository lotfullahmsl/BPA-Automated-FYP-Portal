"""
Proposal service for FYP Management System
Phase 1: Proposal submission logic
Phase 2: Evaluation logic

User Flow: Ahmed's group submits proposal
"""
from models.proposal import db, Proposal
from models.user import Student
from datetime import datetime


def create_or_update_proposal(group_id, data, user_id):
    """
    Create or update proposal
    
    Args:
        group_id (int): Group ID
        data (dict): Proposal data
        user_id (int): User ID making the request
    
    Returns:
        tuple: (proposal, error_message)
    """
    try:
        print(f"DEBUG create_or_update_proposal: group_id={group_id}, user_id={user_id}")
        print(f"DEBUG data keys: {data.keys()}")
        
        # Check if proposal already exists for this group
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        print(f"DEBUG existing proposal: {proposal}")
        
        if proposal:
            # Update existing proposal
            # Only update fields that are provided and not empty
            if 'title' in data and data['title']:
                proposal.title = data['title']
            if 'problem_statement' in data and data['problem_statement']:
                proposal.problem_statement = data['problem_statement']
            if 'objectives' in data and data['objectives']:
                proposal.objectives = data['objectives']
            if 'methodology' in data and data['methodology']:
                proposal.methodology = data['methodology']
            if 'expected_outcomes' in data:
                proposal.expected_outcomes = data['expected_outcomes']
            if 'domain' in data:
                proposal.domain = data['domain']
            # Note: keywords and technologies not in database schema
            if 'status' in data:
                proposal.status = data['status']
            proposal.updated_at = datetime.utcnow()
        else:
            # Create new proposal
            # For drafts, use placeholder text if fields are empty
            status = data.get('status', 'draft')
            
            # Set deadline: 30 days from now if not provided
            from datetime import timedelta
            deadline = data.get('deadline')
            if not deadline and status == 'submitted':
                deadline = (datetime.utcnow() + timedelta(days=30)).date()
            
            proposal = Proposal(
                group_id=group_id,
                title=data.get('title') or 'Untitled Proposal',
                problem_statement=data.get('problem_statement') or 'Draft in progress',
                objectives=data.get('objectives') or 'Draft in progress',
                methodology=data.get('methodology') or 'Draft in progress',
                expected_outcomes=data.get('expected_outcomes'),
                domain=data.get('domain'),
                deadline=deadline,
                # Note: keywords and technologies not in database schema
                status=status
            )
            db.session.add(proposal)
        
        print(f"DEBUG: About to commit proposal: {proposal}")
        print(f"DEBUG: Proposal attributes: title={proposal.title}, group_id={proposal.group_id}, status={proposal.status}")
        
        try:
            db.session.commit()
            print(f"DEBUG: Commit successful, proposal_id: {proposal.proposal_id}")
            return proposal, None
        except Exception as commit_error:
            import traceback
            print("=" * 80)
            print(f"DEBUG COMMIT ERROR: {type(commit_error).__name__}")
            print(f"Error message: {str(commit_error)}")
            print(f"Error args: {commit_error.args}")
            print("Full traceback:")
            print(traceback.format_exc())
            print("=" * 80)
            db.session.rollback()
            return None, f"Database commit failed: {str(commit_error)}"
    
    except Exception as e:
        import traceback
        print("=" * 80)
        print(f"DEBUG ERROR in create_or_update_proposal: {type(e).__name__}: {str(e)}")
        print("Full traceback:")
        print(traceback.format_exc())
        print("=" * 80)
        db.session.rollback()
        return None, str(e)


def submit_proposal(proposal_id):
    """
    Submit proposal for review
    
    Args:
        proposal_id (int): Proposal ID
    
    Returns:
        tuple: (success, error_message)
    """
    try:
        proposal = Proposal.query.get(proposal_id)
        
        if not proposal:
            return False, "Proposal not found"
        
        if proposal.status != 'draft':
            return False, f"Cannot submit proposal with status: {proposal.status}"
        
        # Submit proposal
        proposal.submit()
        db.session.commit()
        
        return True, None
    
    except Exception as e:
        db.session.rollback()
        return False, str(e)


def get_group_members(group_id):
    """
    Get all students in a group
    
    Args:
        group_id (int): Group ID
    
    Returns:
        list: List of students
    """
    try:
        students = Student.query.filter_by(group_id=group_id).all()
        return [s.to_dict() for s in students]
    except Exception as e:
        return []


def validate_proposal_data(data):
    """
    Validate proposal data
    
    Args:
        data (dict): Proposal data
    
    Returns:
        tuple: (is_valid, error_message)
    """
    # Title validation
    title = data.get('title', '').strip()
    if not title:
        return False, "Title is required"
    if len(title) < 10:
        return False, "Title must be at least 10 characters"
    if len(title) > 500:
        return False, "Title must not exceed 500 characters"
    
    # Problem statement validation
    problem = data.get('problem_statement', '').strip()
    if not problem:
        return False, "Problem statement is required"
    if len(problem) < 100:
        return False, "Problem statement must be at least 100 characters"
    
    # Objectives validation
    objectives = data.get('objectives', '').strip()
    if not objectives:
        return False, "Objectives are required"
    if len(objectives) < 50:
        return False, "Objectives must be at least 50 characters"
    
    # Methodology validation
    methodology = data.get('methodology', '').strip()
    if not methodology:
        return False, "Methodology is required"
    if len(methodology) < 100:
        return False, "Methodology must be at least 100 characters"
    
    return True, None
