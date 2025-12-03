"""
Student routes for FYP Management System
Phase 0: FYP registration
Phase 1: Group management

User Flow: Ahmed creates group, invites Sara and Hassan
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import db, Student
from utils.decorators import require_role
import random
import string

bp = Blueprint('students', __name__)


def generate_group_id():
    """Generate unique group ID"""
    # Get current year
    from datetime import datetime
    year = datetime.now().year
    
    # Get next group number
    max_group = db.session.query(db.func.max(Student.group_id)).scalar() or 0
    next_group = max_group + 1
    
    return next_group


def generate_invitation_code():
    """Generate random invitation code"""
    return 'JOIN-' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))


@bp.route('/register-fyp', methods=['POST'])
def register_fyp():
    """
    Register student for FYP and create group
    
    User Flow: Ahmed registers for FYP
    """
    try:
        # Manual token verification for testing
        from flask import request as flask_request
        from flask_jwt_extended import decode_token
        
        auth_header = flask_request.headers.get('Authorization')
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
        
        # Get student
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        # Check eligibility
        if not student.is_eligible_fyp:
            return jsonify({
                'success': False,
                'error': 'You are not eligible for FYP',
                'requirements': {
                    'cgpa': 'Minimum 2.5',
                    'semester': 'Minimum 7',
                    'your_cgpa': float(student.cgpa) if student.cgpa else None,
                    'your_semester': student.semester
                }
            }), 400
        
        # Check if already registered
        if student.registration_status != 'not_registered':
            return jsonify({
                'success': False,
                'error': f'Already registered with status: {student.registration_status}'
            }), 400
        
        # Create group
        group_id = generate_group_id()
        student.group_id = group_id
        student.registration_status = 'registered'
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Successfully registered for FYP',
            'group_id': group_id,
            'student': student.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/groups/invite', methods=['POST'])
def invite_to_group():
    """
    Generate invitation code for group
    
    User Flow: Ahmed generates code to invite Sara and Hassan
    """
    try:
        # Manual token verification for testing
        from flask import request as flask_request
        from flask_jwt_extended import decode_token
        
        auth_header = flask_request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])  # Convert string back to int
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get student
        student = Student.query.filter_by(user_id=user_id).first()
        if not student or not student.group_id:
            return jsonify({'success': False, 'error': 'You must be in a group first'}), 400
        
        # Check group size
        group_members = Student.query.filter_by(group_id=student.group_id).count()
        if group_members >= 3:
            return jsonify({'success': False, 'error': 'Group is full (maximum 3 members)'}), 400
        
        # Generate invitation code (in production, store this in database with expiry)
        invitation_code = generate_invitation_code()
        
        return jsonify({
            'success': True,
            'invitation_code': invitation_code,
            'group_id': student.group_id,
            'current_members': group_members,
            'max_members': 3,
            'message': 'Share this code with your group members'
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/groups/join', methods=['POST'])
def join_group():
    """
    Join group using invitation code
    
    User Flow: Sara and Hassan use code to join Ahmed's group
    """
    try:
        # Manual token verification for testing
        from flask import request as flask_request
        from flask_jwt_extended import decode_token
        
        auth_header = flask_request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])  # Convert string back to int
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data or 'group_id' not in data:
            return jsonify({'success': False, 'error': 'Group ID is required'}), 400
        
        group_id = data['group_id']
        
        # Get student
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        # Check eligibility
        if not student.is_eligible_fyp:
            return jsonify({'success': False, 'error': 'You are not eligible for FYP'}), 400
        
        # Check if already in a group
        if student.group_id:
            return jsonify({'success': False, 'error': 'You are already in a group'}), 400
        
        # Check group size
        group_members = Student.query.filter_by(group_id=group_id).count()
        if group_members >= 3:
            return jsonify({'success': False, 'error': 'Group is full (maximum 3 members)'}), 400
        
        # Check if group exists
        if group_members == 0:
            return jsonify({'success': False, 'error': 'Invalid group ID'}), 404
        
        # Join group
        student.group_id = group_id
        student.registration_status = 'registered'
        
        db.session.commit()
        
        # Get all group members
        members = Student.query.filter_by(group_id=group_id).all()
        
        return jsonify({
            'success': True,
            'message': 'Successfully joined group',
            'group_id': group_id,
            'members': [m.to_dict() for m in members]
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/groups/<int:group_id>', methods=['GET'])
def get_group_info(group_id):
    """Get group information and members"""
    try:
        # Manual token verification for testing
        from flask import request as flask_request
        from flask_jwt_extended import decode_token
        
        auth_header = flask_request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])  # Convert string back to int
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        members = Student.query.filter_by(group_id=group_id).all()
        
        if not members:
            return jsonify({'success': False, 'error': 'Group not found'}), 404
        
        return jsonify({
            'success': True,
            'group_id': group_id,
            'members': [m.to_dict() for m in members],
            'member_count': len(members)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
