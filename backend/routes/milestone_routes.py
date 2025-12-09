"""
Milestone routes for FYP Management System
Phase 3: Milestone Management

User Flow: Create, track, and complete project milestones
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Student
from models.supervision import Milestone
from datetime import datetime

bp = Blueprint('milestones', __name__)


@bp.route('', methods=['POST'])
def create_milestone():
    """
    Create a new milestone (Supervisor or Student)
    
    User Flow: Dr. Amna creates "Requirements Analysis" milestone
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Validate required fields
        required_fields = ['group_id', 'title', 'deadline']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        # Parse deadline
        try:
            deadline = datetime.fromisoformat(data['deadline'].replace('Z', '+00:00'))
        except:
            return jsonify({'success': False, 'error': 'Invalid deadline format. Use ISO format'}), 400
        
        # Create milestone
        milestone = Milestone(
            group_id=data['group_id'],
            title=data['title'],
            description=data.get('description', ''),
            deadline=deadline,
            deliverables=data.get('deliverables', ''),
            created_by=user_id
        )
        
        db.session.add(milestone)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Milestone created successfully',
            'milestone': milestone.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_milestones(group_id):
    """
    Get all milestones for a group
    
    User Flow: Ahmed sees all project milestones
    """
    try:
        milestones = Milestone.query.filter_by(group_id=group_id).order_by(Milestone.deadline).all()
        
        # Check for overdue milestones
        for milestone in milestones:
            milestone.check_overdue()
        
        db.session.commit()
        
        milestone_list = [m.to_dict() for m in milestones]
        
        # Calculate progress
        total = len(milestones)
        completed = len([m for m in milestones if m.status == 'completed'])
        progress_percentage = round((completed / total * 100), 2) if total > 0 else 0
        
        return jsonify({
            'success': True,
            'milestones': milestone_list,
            'count': total,
            'progress': {
                'total': total,
                'completed': completed,
                'percentage': progress_percentage
            }
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:milestone_id>', methods=['PUT'])
def update_milestone(milestone_id):
    """
    Update milestone details
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        milestone = Milestone.query.get(milestone_id)
        if not milestone:
            return jsonify({'success': False, 'error': 'Milestone not found'}), 404
        
        data = request.get_json()
        
        # Update fields
        if 'title' in data:
            milestone.title = data['title']
        if 'description' in data:
            milestone.description = data['description']
        if 'deadline' in data:
            try:
                milestone.deadline = datetime.fromisoformat(data['deadline'].replace('Z', '+00:00'))
            except:
                return jsonify({'success': False, 'error': 'Invalid deadline format'}), 400
        if 'deliverables' in data:
            milestone.deliverables = data['deliverables']
        if 'status' in data:
            milestone.status = data['status']
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Milestone updated successfully',
            'milestone': milestone.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:milestone_id>/submit', methods=['POST'])
def submit_milestone(milestone_id):
    """
    Submit milestone for review (Student)
    
    User Flow: Ahmed submits completed milestone
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
            user_role = decoded.get('role')
            
            if user_role != 'student':
                return jsonify({'success': False, 'error': 'Access denied. Students only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        milestone = Milestone.query.get(milestone_id)
        if not milestone:
            return jsonify({'success': False, 'error': 'Milestone not found'}), 404
        
        data = request.get_json()
        
        milestone.submission_notes = data.get('submission_notes', '')
        milestone.status = 'completed'
        milestone.completed_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Milestone submitted for review',
            'milestone': milestone.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:milestone_id>/approve', methods=['POST'])
def approve_milestone(milestone_id):
    """
    Approve milestone (Supervisor)
    
    User Flow: Dr. Amna approves milestone
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'success': False, 'error': 'Authorization token required'}), 401
        
        token = auth_header.split(' ')[1]
        
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
            user_role = decoded.get('role')
            
            if user_role not in ['supervisor', 'panel_member']:
                return jsonify({'success': False, 'error': 'Access denied. Supervisors only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        milestone = Milestone.query.get(milestone_id)
        if not milestone:
            return jsonify({'success': False, 'error': 'Milestone not found'}), 404
        
        data = request.get_json()
        
        milestone.supervisor_feedback = data.get('feedback', '')
        milestone.approved_by = user_id
        milestone.approved_at = datetime.utcnow()
        milestone.status = 'completed'
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Milestone approved successfully',
            'milestone': milestone.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500



@bp.route('/supervisor/<int:supervisor_id>', methods=['GET'])
def get_supervisor_milestones(supervisor_id):
    """
    Get all milestones for a supervisor's groups
    
    User Flow: Dr. Amna sees all milestones from her supervised groups
    """
    try:
        from models.supervision import Supervision
        from models.proposal import Proposal
        from models.user import Student
        
        # Get all groups supervised by this supervisor
        supervisions = Supervision.query.filter_by(supervisor_id=supervisor_id).all()
        group_ids = [s.group_id for s in supervisions]
        
        # Get all milestones for these groups
        milestones = Milestone.query.filter(Milestone.group_id.in_(group_ids)).order_by(Milestone.deadline).all()
        
        # Check for overdue milestones
        for milestone in milestones:
            milestone.check_overdue()
        
        db.session.commit()
        
        milestone_list = []
        for milestone in milestones:
            milestone_dict = milestone.to_dict()
            
            # Get project title
            proposal = Proposal.query.filter_by(group_id=milestone.group_id).first()
            if proposal:
                milestone_dict['project_title'] = proposal.title
            
            # Get students
            students = Student.query.filter_by(group_id=milestone.group_id).all()
            milestone_dict['students'] = [
                {
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'email': s.user.email
                } for s in students if s.user
            ]
            
            milestone_list.append(milestone_dict)
        
        return jsonify({
            'success': True,
            'milestones': milestone_list,
            'count': len(milestones)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
