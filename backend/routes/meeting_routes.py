"""
Meeting routes for FYP Management System
Phase 4 - Flow 2: Meeting Management

User Flow: Schedule and manage supervisor-student meetings
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Faculty, Student
from models.supervision import Meeting, Supervision
from models.notification import Notification
from datetime import datetime

bp = Blueprint('meetings', __name__)


@bp.route('', methods=['POST'])
def schedule_meeting():
    """
    Schedule a meeting with validation
    
    User Flow: Dr. Amna schedules weekly meeting
    Validation Rules:
    - Date cannot be in past
    - Duration: 15-180 minutes
    - Location required (min 3 characters)
    - Agenda required (min 10 characters)
    - Group must be supervised by this supervisor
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
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Validate required fields
        required_fields = ['group_id', 'supervisor_id', 'meeting_date', 'location', 'agenda']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        group_id = data['group_id']
        supervisor_id = data['supervisor_id']
        location = data['location'].strip()
        agenda = data['agenda'].strip()
        duration_minutes = data.get('duration_minutes', 60)
        
        # Validate location (min 3 characters)
        if len(location) < 3:
            return jsonify({'success': False, 'error': 'Location must be at least 3 characters'}), 400
        
        # Validate agenda (min 10 characters)
        if len(agenda) < 10:
            return jsonify({'success': False, 'error': 'Agenda must be at least 10 characters'}), 400
        
        # Validate duration (15-180 minutes)
        if duration_minutes < 15 or duration_minutes > 180:
            return jsonify({'success': False, 'error': 'Duration must be between 15 and 180 minutes'}), 400
        
        # Parse meeting date
        try:
            meeting_date = datetime.fromisoformat(data['meeting_date'].replace('Z', '+00:00'))
        except:
            return jsonify({'success': False, 'error': 'Invalid meeting date format'}), 400
        
        # Validate date is not in past
        if meeting_date < datetime.utcnow():
            return jsonify({'success': False, 'error': 'Meeting date cannot be in the past'}), 400
        
        # Verify supervision exists
        supervision = Supervision.query.filter_by(
            group_id=group_id,
            supervisor_id=supervisor_id
        ).first()
        
        if not supervision:
            return jsonify({'success': False, 'error': 'This supervisor is not assigned to this group'}), 400
        
        # Create meeting
        meeting = Meeting(
            group_id=group_id,
            supervisor_id=supervisor_id,
            meeting_date=meeting_date,
            duration_minutes=duration_minutes,
            location=location,
            agenda=agenda,
            status='scheduled',
            created_by=user_id
        )
        
        db.session.add(meeting)
        
        # Create notifications for students
        students = Student.query.filter_by(group_id=group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='meeting_scheduled',
                    title='Meeting Scheduled',
                    message=f'Your supervisor has scheduled a meeting on {meeting_date.strftime("%B %d, %Y at %I:%M %p")}. Location: {location}',
                    link_url='/student/progress',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Meeting scheduled successfully',
            'meeting': meeting.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_meetings(group_id):
    """
    Get all meetings for a group
    
    User Flow: Ahmed sees all scheduled meetings
    """
    try:
        meetings = Meeting.query.filter_by(group_id=group_id).order_by(Meeting.meeting_date.desc()).all()
        
        meeting_list = []
        for meeting in meetings:
            meeting_dict = meeting.to_dict()
            
            # Get supervisor info
            from models.user import Faculty
            supervisor = Faculty.query.get(meeting.supervisor_id)
            if supervisor and supervisor.user:
                meeting_dict['supervisor_name'] = f"{supervisor.user.first_name} {supervisor.user.last_name}"
            
            meeting_list.append(meeting_dict)
        
        return jsonify({
            'success': True,
            'meetings': meeting_list,
            'count': len(meetings)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:meeting_id>', methods=['PUT'])
def update_meeting(meeting_id):
    """
    Update meeting details or add notes
    
    User Flow: Dr. Amna adds meeting notes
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
        
        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'success': False, 'error': 'Meeting not found'}), 404
        
        data = request.get_json()
        
        # Update fields
        if 'meeting_date' in data:
            try:
                meeting.meeting_date = datetime.fromisoformat(data['meeting_date'].replace('Z', '+00:00'))
            except:
                return jsonify({'success': False, 'error': 'Invalid meeting date format'}), 400
        
        if 'duration_minutes' in data:
            meeting.duration_minutes = data['duration_minutes']
        if 'location' in data:
            meeting.location = data['location']
        if 'agenda' in data:
            meeting.agenda = data['agenda']
        if 'status' in data:
            meeting.status = data['status']
        if 'discussion_points' in data:
            meeting.discussion_points = data['discussion_points']
        if 'action_items' in data:
            meeting.action_items = data['action_items']
        if 'next_meeting_date' in data:
            try:
                meeting.next_meeting_date = datetime.fromisoformat(data['next_meeting_date'].replace('Z', '+00:00'))
            except:
                pass
        
        meeting.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Meeting updated successfully',
            'meeting': meeting.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:meeting_id>', methods=['GET'])
def get_meeting(meeting_id):
    """
    Get meeting details
    """
    try:
        meeting = Meeting.query.get(meeting_id)
        
        if not meeting:
            return jsonify({'success': False, 'error': 'Meeting not found'}), 404
        
        return jsonify({
            'success': True,
            'meeting': meeting.to_dict()
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/supervisor/<int:supervisor_id>', methods=['GET'])
def get_supervisor_meetings(supervisor_id):
    """
    Get all meetings for a supervisor
    
    User Flow: Dr. Amna sees all her scheduled meetings
    """
    try:
        meetings = Meeting.query.filter_by(supervisor_id=supervisor_id).order_by(Meeting.meeting_date.desc()).all()
        
        meeting_list = []
        for meeting in meetings:
            meeting_dict = meeting.to_dict()
            
            # Get group info
            from models.proposal import Proposal
            proposal = Proposal.query.filter_by(group_id=meeting.group_id).first()
            if proposal:
                meeting_dict['project_title'] = proposal.title
            
            # Get students
            students = Student.query.filter_by(group_id=meeting.group_id).all()
            meeting_dict['students'] = [
                {
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'email': s.user.email
                } for s in students if s.user
            ]
            
            meeting_list.append(meeting_dict)
        
        return jsonify({
            'success': True,
            'meetings': meeting_list,
            'count': len(meetings)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:meeting_id>/complete', methods=['PUT'])
def complete_meeting(meeting_id):
    """
    Mark meeting as completed with notes
    
    User Flow: Dr. Amna completes meeting and adds notes
    Validation Rules:
    - Meeting must exist and be scheduled
    - Discussion points required (min 50 characters)
    - At least 1 action item required
    - Next meeting date must be in future (optional)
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
        
        meeting = Meeting.query.get(meeting_id)
        if not meeting:
            return jsonify({'success': False, 'error': 'Meeting not found'}), 404
        
        if meeting.status != 'scheduled':
            return jsonify({'success': False, 'error': 'Meeting is not in scheduled status'}), 400
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        discussion_points = data.get('discussion_points', '').strip()
        action_items = data.get('action_items', '').strip()
        
        # Validate discussion points (min 50 characters)
        if len(discussion_points) < 50:
            return jsonify({'success': False, 'error': 'Discussion points must be at least 50 characters'}), 400
        
        # Validate action items (required)
        if len(action_items) < 10:
            return jsonify({'success': False, 'error': 'Action items are required (minimum 10 characters)'}), 400
        
        # Update meeting
        meeting.discussion_points = discussion_points
        meeting.action_items = action_items
        meeting.status = 'completed'
        meeting.updated_at = datetime.utcnow()
        
        # Optional: Next meeting date
        if 'next_meeting_date' in data and data['next_meeting_date']:
            try:
                next_meeting_date = datetime.fromisoformat(data['next_meeting_date'].replace('Z', '+00:00'))
                if next_meeting_date < datetime.utcnow():
                    return jsonify({'success': False, 'error': 'Next meeting date must be in the future'}), 400
                meeting.next_meeting_date = next_meeting_date
            except:
                return jsonify({'success': False, 'error': 'Invalid next meeting date format'}), 400
        
        # Update supervision stats (increment total_meetings)
        supervision = Supervision.query.filter_by(
            group_id=meeting.group_id,
            supervisor_id=meeting.supervisor_id
        ).first()
        
        # Create notifications for students
        students = Student.query.filter_by(group_id=meeting.group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='meeting_completed',
                    title='Meeting Completed',
                    message=f'Your supervisor has completed the meeting notes. Please review the action items.',
                    link_url='/student/progress',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Meeting marked as completed',
            'meeting': meeting.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
