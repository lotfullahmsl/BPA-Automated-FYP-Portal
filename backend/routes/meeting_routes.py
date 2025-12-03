"""
Meeting routes for FYP Management System
Phase 3: Meeting Management

User Flow: Schedule and manage supervisor-student meetings
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db
from models.supervision import Meeting
from datetime import datetime

bp = Blueprint('meetings', __name__)


@bp.route('', methods=['POST'])
def schedule_meeting():
    """
    Schedule a meeting
    
    User Flow: Dr. Amna schedules weekly meeting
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
        required_fields = ['group_id', 'supervisor_id', 'meeting_date']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        # Parse meeting date
        try:
            meeting_date = datetime.fromisoformat(data['meeting_date'].replace('Z', '+00:00'))
        except:
            return jsonify({'success': False, 'error': 'Invalid meeting date format'}), 400
        
        # Create meeting
        meeting = Meeting(
            group_id=data['group_id'],
            supervisor_id=data['supervisor_id'],
            meeting_date=meeting_date,
            duration_minutes=data.get('duration_minutes', 60),
            location=data.get('location', ''),
            agenda=data.get('agenda', ''),
            created_by=user_id
        )
        
        db.session.add(meeting)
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
