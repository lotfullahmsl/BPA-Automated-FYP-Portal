"""
Student routes for FYP Management System
Phase 0: FYP registration
Phase 1: Group management

User Flow: Ahmed creates group, invites Sara and Hassan
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import db, Student
from models.group import Group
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


@bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_student_dashboard():
    """
    Get comprehensive dashboard data for student
    Phase 10: Dynamic Dashboards
    
    Returns:
    - Proposal status
    - Supervisor info
    - Group members
    - Milestones progress
    - Upcoming meetings
    - Recent logbook entries
    - Defense schedule
    - Statistics
    """
    try:
        from models.proposal import Proposal
        from models.supervision import Supervision, Milestone, Meeting
        from models.logbook import LogbookEntry
        from models.defense import ProposalDefense
        from datetime import datetime, timedelta
        
        # Get user ID from JWT token (returns string, convert to int)
        user_id = int(get_jwt_identity())
        
        # Get student
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        if not student.group_id:
            return jsonify({'success': False, 'error': 'No group assigned'}), 400
        
        # Get group info
        group = Group.query.get(student.group_id)
        group_members = Student.query.filter_by(group_id=student.group_id).all()
        
        # Get proposal
        proposal = Proposal.query.filter_by(group_id=student.group_id).first()
        proposal_data = None
        if proposal:
            proposal_data = {
                'proposal_id': proposal.proposal_id,
                'title': proposal.title,
                'status': proposal.status,
                'submission_date': proposal.submission_date.isoformat() if proposal.submission_date else None,
                'approval_date': proposal.approval_date.isoformat() if proposal.approval_date else None
            }
        
        # Get supervision
        supervision = Supervision.query.filter_by(group_id=student.group_id).first()
        supervisor_data = None
        if supervision and supervision.supervisor:
            # Faculty has user relationship - get name and email from user table
            supervisor_user = supervision.supervisor.user
            supervisor_data = {
                'supervisor_id': supervision.supervisor_id,
                'name': f"{supervisor_user.first_name} {supervisor_user.last_name}",
                'email': supervisor_user.email,
                'department': supervision.supervisor.department
            }
        
        # Get milestones
        milestones = Milestone.query.filter_by(group_id=student.group_id).all()
        completed_milestones = sum(1 for m in milestones if m.status == 'completed')
        total_milestones = len(milestones)
        
        # Get upcoming meetings
        upcoming_meetings = Meeting.query.filter(
            Meeting.group_id == student.group_id,
            Meeting.meeting_date >= datetime.now().date(),
            Meeting.status == 'scheduled'
        ).order_by(Meeting.meeting_date).limit(3).all()
        
        meetings_data = [{
            'meeting_id': m.meeting_id,
            'title': m.agenda or 'Meeting',  # Use agenda as title
            'date': m.meeting_date.isoformat(),
            'time': f"{m.duration_minutes} mins" if m.duration_minutes else 'TBD',  # Use duration instead of time
            'location': m.location,
            'status': m.status
        } for m in upcoming_meetings]
        
        # Get recent logbook entries
        recent_logbook = LogbookEntry.query.filter_by(
            group_id=student.group_id
        ).order_by(LogbookEntry.entry_date.desc()).limit(5).all()
        
        logbook_data = [{
            'entry_id': entry.entry_id,
            'entry_date': entry.entry_date.isoformat(),
            'title': entry.discussion_summary[:50] + '...' if len(entry.discussion_summary) > 50 else entry.discussion_summary,  # Use discussion_summary as title
            'status': entry.status
        } for entry in recent_logbook]
        
        # Get defenses - join through proposal since ProposalDefense has proposal_id, not group_id
        defenses = []
        next_defense = None
        completed_defenses = 0
        
        if proposal:
            defenses = ProposalDefense.query.filter_by(proposal_id=proposal.proposal_id).order_by(ProposalDefense.defense_date).all()
            
            for defense in defenses:
                if defense.status == 'completed':
                    completed_defenses += 1
                elif defense.status == 'scheduled' and not next_defense:
                    next_defense = {
                        'defense_id': defense.defense_id,
                        'defense_type': defense.defense_type,
                        'date': defense.defense_date.isoformat() if defense.defense_date else None,
                        'time': str(defense.defense_time) if defense.defense_time else None,
                        'location': defense.location,
                        'status': defense.status
                    }
        
        # Calculate statistics
        stats = {
            'proposal_status': proposal.status if proposal else 'not_submitted',
            'completed_milestones': completed_milestones,
            'total_milestones': total_milestones,
            'milestone_progress': round((completed_milestones / total_milestones * 100) if total_milestones > 0 else 0, 1),
            'total_meetings': Meeting.query.filter_by(group_id=student.group_id).count(),
            'logbook_entries': LogbookEntry.query.filter_by(group_id=student.group_id).count(),
            'completed_defenses': completed_defenses,
            'total_defenses': len(defenses)
        }
        
        # Recent activities
        activities = []
        
        # Add recent logbook entries to activities
        for entry in recent_logbook[:3]:
            activities.append({
                'type': 'logbook',
                'message': f"Logbook entry: {entry.discussion_summary[:30]}...",  # Use discussion_summary
                'date': entry.entry_date.isoformat(),
                'status': entry.status
            })
        
        # Add recent meetings to activities
        recent_past_meetings = Meeting.query.filter(
            Meeting.group_id == student.group_id,
            Meeting.meeting_date < datetime.now().date()
        ).order_by(Meeting.meeting_date.desc()).limit(2).all()
        
        for meeting in recent_past_meetings:
            activities.append({
                'type': 'meeting',
                'message': f"Meeting: {meeting.agenda or 'Discussion'}",  # Use agenda instead of title
                'date': meeting.meeting_date.isoformat(),
                'status': meeting.status
            })
        
        # Sort activities by date
        activities.sort(key=lambda x: x['date'], reverse=True)
        
        return jsonify({
            'success': True,
            'dashboard': {
                'student': {
                    'student_id': student.student_id,
                    'name': f"{student.user.first_name} {student.user.last_name}",
                    'registration_number': student.registration_number,
                    'group_id': student.group_id
                },
                'group': {
                    'group_id': group.group_id if group else None,
                    'group_name': group.group_name if group else None,
                    'members': [{
                        'student_id': m.student_id,
                        'name': f"{m.user.first_name} {m.user.last_name}",
                        'registration_number': m.registration_number
                    } for m in group_members]
                },
                'proposal': proposal_data,
                'supervisor': supervisor_data,
                'stats': stats,
                'upcoming_meetings': meetings_data,
                'recent_logbook': logbook_data,
                'next_defense': next_defense,
                'recent_activities': activities[:5]
            }
        }), 200
        
    except Exception as e:
        print(f"Error in get_student_dashboard: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500
