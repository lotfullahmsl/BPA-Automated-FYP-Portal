"""
Proposal routes for FYP Management System
Phase 1: Proposal submission

User Flow: Ahmed's group creates and submits proposal
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.proposal import db, Proposal
from models.user import Student
from services.proposal_service import (
    create_or_update_proposal, submit_proposal, 
    get_group_members, validate_proposal_data
)
from services.email_service import send_proposal_submitted_email, send_coordinator_notification
from utils.decorators import require_role

bp = Blueprint('proposals', __name__)


@bp.route('', methods=['POST'])
def create_proposal():
    """
    Create or update proposal (draft or submit)
    
    User Flow: Ahmed creates proposal draft
    """
    try:
        # Manual token verification for testing
        from flask_jwt_extended import decode_token
        
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])  # Convert string back to int
            user_role = decoded.get('role')
            
            if user_role != 'student':
                return jsonify({'success': False, 'error': 'Access denied. Students only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Get student's group_id
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        if not student.group_id:
            return jsonify({'success': False, 'error': 'You must be in a group to create a proposal'}), 400
        
        # Validate proposal data if submitting
        status = data.get('status', 'draft')
        if status == 'submitted':
            is_valid, error = validate_proposal_data(data)
            if not is_valid:
                return jsonify({'success': False, 'error': error}), 400
        
        # Create or update proposal
        proposal, error = create_or_update_proposal(student.group_id, data, user_id)
        
        if error:
            return jsonify({'success': False, 'error': f'Failed to save proposal: {error}'}), 500
        
        # If submitting, send notifications
        if status == 'submitted' and proposal.status == 'submitted':
            # Get group members
            members = get_group_members(student.group_id)
            student_emails = [m['user']['email'] for m in members if m.get('user')]
            student_names = [m['user']['full_name'] for m in members if m.get('user')]
            
            # Send emails
            send_proposal_submitted_email(student_emails, proposal.title, student.group_id)
            # TODO: Get coordinator email and send notification
            # send_coordinator_notification(coordinator_email, proposal.title, student.group_id, student_names)
        
        return jsonify({
            'success': True,
            'message': 'Proposal saved successfully' if status == 'draft' else 'Proposal submitted successfully',
            'proposal': proposal.to_dict()
        }), 201 if not Proposal.query.filter_by(group_id=student.group_id).first() else 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:proposal_id>', methods=['GET'])
def get_proposal(proposal_id):
    """Get proposal details"""
    try:
        # Manual token verification for testing
        from flask_jwt_extended import decode_token
        
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            try:
                decoded = decode_token(token)
                user_id = int(decoded['sub'])  # Convert string back to int
            except:
                pass
        proposal = Proposal.query.get(proposal_id)
        
        if not proposal:
            return jsonify({'success': False, 'error': 'Proposal not found'}), 404
        
        return jsonify({
            'success': True,
            'proposal': proposal.to_dict()
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_proposal(group_id):
    """Get proposal by group ID"""
    try:
        # Manual token verification for testing
        from flask_jwt_extended import decode_token
        
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            try:
                decoded = decode_token(token)
                user_id = int(decoded['sub'])  # Convert string back to int
            except:
                pass
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        
        if not proposal:
            return jsonify({'success': False, 'error': 'No proposal found for this group'}), 404
        
        return jsonify({
            'success': True,
            'proposal': proposal.to_dict()
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('', methods=['GET'])
@jwt_required()
@require_role(['coordinator', 'admin'])
def get_all_proposals():
    """Get all proposals (coordinator only)"""
    try:
        status_filter = request.args.get('status')
        
        query = Proposal.query
        if status_filter:
            query = query.filter_by(status=status_filter)
        
        proposals = query.order_by(Proposal.submission_date.desc()).all()
        
        return jsonify({
            'success': True,
            'proposals': [p.to_dict() for p in proposals],
            'count': len(proposals)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
