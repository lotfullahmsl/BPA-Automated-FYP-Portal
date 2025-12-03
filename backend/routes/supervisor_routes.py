"""
Supervisor routes for FYP Management System
Phase 3: Supervisor Assignment & Progress Monitoring

User Flow: Dr. Amna manages supervised groups
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Faculty, Student, User
from models.proposal import Proposal
from models.supervision import Supervision, Milestone, ProgressReport, Meeting
from services.email_service import send_supervisor_assignment_email
from datetime import datetime

bp = Blueprint('supervisor', __name__)


@bp.route('/assign', methods=['POST'])
def assign_supervisor():
    """
    Assign supervisor to a group (Coordinator only)
    
    User Flow: Dr. Tamim assigns Dr. Amna as supervisor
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
            
            if user_role not in ['coordinator', 'admin']:
                return jsonify({'success': False, 'error': 'Access denied. Coordinators only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data or 'group_id' not in data or 'supervisor_id' not in data:
            return jsonify({'success': False, 'error': 'Group ID and Supervisor ID are required'}), 400
        
        group_id = data['group_id']
        supervisor_id = data['supervisor_id']
        
        # Validate proposal is approved
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        if not proposal:
            return jsonify({'success': False, 'error': 'No proposal found for this group'}), 404
        
        if proposal.status != 'approved':
            return jsonify({'success': False, 'error': 'Can only assign supervisor to approved proposals'}), 400
        
        # Validate supervisor exists
        supervisor = Faculty.query.get(supervisor_id)
        if not supervisor:
            return jsonify({'success': False, 'error': 'Supervisor not found'}), 404
        
        # Check if supervisor already assigned
        existing = Supervision.query.filter_by(group_id=group_id).first()
        if existing:
            return jsonify({'success': False, 'error': 'Supervisor already assigned to this group'}), 400
        
        # Create supervision
        supervision = Supervision(
            group_id=group_id,
            supervisor_id=supervisor_id
        )
        db.session.add(supervision)
        db.session.commit()
        
        # Send email notification
        send_supervisor_assignment_email(
            supervisor.user.email,
            supervisor.user.first_name,
            proposal.title,
            group_id
        )
        
        return jsonify({
            'success': True,
            'message': 'Supervisor assigned successfully',
            'supervision': supervision.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/my-groups', methods=['GET'])
def get_my_groups():
    """
    Get all groups supervised by current faculty member
    
    User Flow: Dr. Amna sees all her supervised groups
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
                return jsonify({'success': False, 'error': 'Access denied. Faculty only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get faculty record
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty record not found'}), 404
        
        # Get supervisions
        supervisions = Supervision.query.filter_by(supervisor_id=faculty.faculty_id).all()
        
        groups = []
        for supervision in supervisions:
            # Get proposal
            proposal = Proposal.query.filter_by(group_id=supervision.group_id).first()
            
            # Get students
            students = Student.query.filter_by(group_id=supervision.group_id).all()
            
            # Get progress stats
            milestones = Milestone.query.filter_by(group_id=supervision.group_id).all()
            completed_milestones = len([m for m in milestones if m.status == 'completed'])
            total_milestones = len(milestones)
            
            group_data = {
                'supervision': supervision.to_dict(),
                'proposal': proposal.to_dict() if proposal else None,
                'students': [
                    {
                        'name': f"{s.user.first_name} {s.user.last_name}",
                        'email': s.user.email,
                        'registration': s.registration_number
                    } for s in students if s.user
                ],
                'progress': {
                    'total_milestones': total_milestones,
                    'completed_milestones': completed_milestones,
                    'progress_percentage': round((completed_milestones / total_milestones * 100), 2) if total_milestones > 0 else 0
                }
            }
            
            groups.append(group_data)
        
        return jsonify({
            'success': True,
            'groups': groups,
            'count': len(groups)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_supervision():
    """
    Get supervision details for a group
    """
    try:
        # Manual token verification
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            try:
                decoded = decode_token(token)
                user_id = int(decoded['sub'])
            except:
                pass
        
        supervision = Supervision.query.filter_by(group_id=group_id).first()
        
        if not supervision:
            return jsonify({'success': False, 'error': 'No supervisor assigned to this group'}), 404
        
        # Get supervisor details
        supervisor = Faculty.query.get(supervision.supervisor_id)
        supervision_dict = supervision.to_dict()
        
        if supervisor and supervisor.user:
            supervision_dict['supervisor'] = {
                'name': f"{supervisor.user.first_name} {supervisor.user.last_name}",
                'email': supervisor.user.email,
                'designation': supervisor.designation,
                'department': supervisor.department
            }
        
        return jsonify({
            'success': True,
            'supervision': supervision_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
