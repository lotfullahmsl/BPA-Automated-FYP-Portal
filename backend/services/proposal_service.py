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
        # Check if proposal already exists for this group
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        
        if proposal:
            # Update existing proposal
            proposal.title = data.get('title', proposal.title)
            proposal.problem_statement = data.get('problem_statement', proposal.problem_statement)
            proposal.objectives = data.get('objectives', proposal.objectives)
            proposal.methodology = data.get('methodology', proposal.methodology)
            proposal.expected_outcomes = data.get('expected_outcomes', proposal.expected_outcomes)
            proposal.domain = data.get('domain', proposal.domain)
            proposal.keywords = data.get('keywords', proposal.keywords)
            proposal.technologies = data.get('technologies', proposal.technologies)
            proposal.document_path = data.get('document_path', proposal.document_path)
            proposal.status = data.get('status', proposal.status)
            proposal.updated_at = datetime.utcnow()
        else:
            # Create new proposal
            proposal = Proposal(
                group_id=group_id,
                title=data.get('title'),
                problem_statement=data.get('problem_statement'),
                objectives=data.get('objectives'),
                methodology=data.get('methodology'),
                expected_outcomes=data.get('expected_outcomes'),
                domain=data.get('domain'),
                keywords=data.get('keywords'),
                technologies=data.get('technologies'),
                document_path=data.get('document_path'),
                status=data.get('status', 'draft')
            )
            db.session.add(proposal)
        
        db.session.commit()
        return proposal, None
    
    except Exception as e:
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
