"""
Logbook routes for FYP Management System
Phase 4 - Flow 4: Logbook Verification

User Flow: Students create logbook entries, supervisors verify them
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Student
from models.logbook import LogbookEntry
from models.supervision import Meeting
from models.notification import Notification
from datetime import datetime, date

bp = Blueprint('logbook', __name__)


@bp.route('/entries', methods=['POST'])
def create_logbook_entry():
    """
    Create a new logbook entry
    
    User Flow: Student creates logbook entry after meeting
    Validation Rules:
    - Discussion summary required (min 50 characters)
    - Tasks completed required (min 20 characters)
    - Next steps required (min 20 characters)
    - Hours worked: 1-40 hours
    - Entry date cannot be in future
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
        
        # Get student's group_id
        student = Student.query.filter_by(user_id=user_id).first()
        if not student or not student.group_id:
            return jsonify({'success': False, 'error': 'Student not assigned to a group'}), 400
        
        # Validate required fields
        required_fields = ['entry_date', 'discussion_summary', 'tasks_completed', 'next_steps', 'hours_worked']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        discussion_summary = data['discussion_summary'].strip()
        tasks_completed = data['tasks_completed'].strip()
        next_steps = data['next_steps'].strip()
        hours_worked = int(data['hours_worked'])
        
        # Validate discussion summary (min 50 characters)
        if len(discussion_summary) < 50:
            return jsonify({'success': False, 'error': 'Discussion summary must be at least 50 characters'}), 400
        
        # Validate tasks completed (min 20 characters)
        if len(tasks_completed) < 20:
            return jsonify({'success': False, 'error': 'Tasks completed must be at least 20 characters'}), 400
        
        # Validate next steps (min 20 characters)
        if len(next_steps) < 20:
            return jsonify({'success': False, 'error': 'Next steps must be at least 20 characters'}), 400
        
        # Validate hours worked (1-40 hours)
        if hours_worked < 1 or hours_worked > 40:
            return jsonify({'success': False, 'error': 'Hours worked must be between 1 and 40'}), 400
        
        # Parse entry date
        try:
            entry_date = datetime.strptime(data['entry_date'], '%Y-%m-%d').date()
        except:
            return jsonify({'success': False, 'error': 'Invalid entry date format (use YYYY-MM-DD)'}), 400
        
        # Validate entry date is not in future
        if entry_date > date.today():
            return jsonify({'success': False, 'error': 'Entry date cannot be in the future'}), 400
        
        # Create logbook entry
        entry = LogbookEntry(
            group_id=student.group_id,
            meeting_id=data.get('meeting_id'),
            entry_date=entry_date,
            discussion_summary=discussion_summary,
            tasks_completed=tasks_completed,
            next_steps=next_steps,
            hours_worked=hours_worked,
            status='pending',
            created_by=user_id
        )
        
        db.session.add(entry)
        
        # Create notification for supervisor
        from models.supervision import Supervision
        from models.user import Faculty
        
        supervision = Supervision.query.filter_by(group_id=student.group_id).first()
        if supervision and supervision.supervisor:
            supervisor_user = supervision.supervisor.user
            if supervisor_user:
                notification = Notification(
                    user_id=supervisor_user.user_id,
                    notification_type='logbook_entry_pending',
                    title='New Logbook Entry Pending',
                    message=f'Group {student.group_id} has submitted a new logbook entry for review.',
                    link_url='/supervisor/logbook',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Logbook entry created successfully',
            'entry': entry.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_logbook_entries(group_id):
    """
    Get all logbook entries for a group
    
    User Flow: Student sees all their logbook entries
    """
    try:
        entries = LogbookEntry.query.filter_by(group_id=group_id).order_by(LogbookEntry.entry_date.desc()).all()
        
        entry_list = []
        for entry in entries:
            entry_dict = entry.to_dict()
            
            # Get meeting info if linked
            if entry.meeting_id:
                meeting = Meeting.query.get(entry.meeting_id)
                if meeting:
                    entry_dict['meeting_date'] = meeting.meeting_date.isoformat() if meeting.meeting_date else None
                    entry_dict['meeting_location'] = meeting.location
            
            entry_list.append(entry_dict)
        
        return jsonify({
            'success': True,
            'entries': entry_list,
            'count': len(entries)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/supervisor/<int:supervisor_id>', methods=['GET'])
def get_supervisor_logbook_entries(supervisor_id):
    """
    Get all logbook entries for a supervisor's groups
    
    User Flow: Supervisor sees all logbook entries from their groups
    """
    try:
        from models.supervision import Supervision
        
        # Get all groups supervised by this supervisor
        supervisions = Supervision.query.filter_by(supervisor_id=supervisor_id).all()
        group_ids = [s.group_id for s in supervisions]
        
        # Get all logbook entries for these groups
        entries = LogbookEntry.query.filter(LogbookEntry.group_id.in_(group_ids)).order_by(LogbookEntry.entry_date.desc()).all()
        
        entry_list = []
        for entry in entries:
            entry_dict = entry.to_dict()
            
            # Get group info
            from models.proposal import Proposal
            proposal = Proposal.query.filter_by(group_id=entry.group_id).first()
            if proposal:
                entry_dict['project_title'] = proposal.title
            
            # Get students
            students = Student.query.filter_by(group_id=entry.group_id).all()
            entry_dict['students'] = [
                {
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'email': s.user.email
                } for s in students if s.user
            ]
            
            entry_list.append(entry_dict)
        
        return jsonify({
            'success': True,
            'entries': entry_list,
            'count': len(entries)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/entries/<int:entry_id>', methods=['GET'])
def get_logbook_entry(entry_id):
    """
    Get single logbook entry details
    """
    try:
        entry = LogbookEntry.query.get(entry_id)
        
        if not entry:
            return jsonify({'success': False, 'error': 'Logbook entry not found'}), 404
        
        entry_dict = entry.to_dict()
        
        # Get students
        students = Student.query.filter_by(group_id=entry.group_id).all()
        entry_dict['students'] = [
            {
                'name': f"{s.user.first_name} {s.user.last_name}",
                'email': s.user.email
            } for s in students if s.user
        ]
        
        return jsonify({
            'success': True,
            'entry': entry_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/entries/<int:entry_id>', methods=['PUT'])
def update_logbook_entry(entry_id):
    """
    Update logbook entry (only if not verified)
    
    User Flow: Student updates entry before supervisor verification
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
        
        entry = LogbookEntry.query.get(entry_id)
        if not entry:
            return jsonify({'success': False, 'error': 'Logbook entry not found'}), 404
        
        if entry.status != 'pending' and entry.status != 'revision_requested':
            return jsonify({'success': False, 'error': 'Cannot update verified or rejected entries'}), 400
        
        data = request.get_json()
        
        # Update fields
        if 'discussion_summary' in data:
            if len(data['discussion_summary'].strip()) < 50:
                return jsonify({'success': False, 'error': 'Discussion summary must be at least 50 characters'}), 400
            entry.discussion_summary = data['discussion_summary'].strip()
        
        if 'tasks_completed' in data:
            if len(data['tasks_completed'].strip()) < 20:
                return jsonify({'success': False, 'error': 'Tasks completed must be at least 20 characters'}), 400
            entry.tasks_completed = data['tasks_completed'].strip()
        
        if 'next_steps' in data:
            if len(data['next_steps'].strip()) < 20:
                return jsonify({'success': False, 'error': 'Next steps must be at least 20 characters'}), 400
            entry.next_steps = data['next_steps'].strip()
        
        if 'hours_worked' in data:
            hours = int(data['hours_worked'])
            if hours < 1 or hours > 40:
                return jsonify({'success': False, 'error': 'Hours worked must be between 1 and 40'}), 400
            entry.hours_worked = hours
        
        # If status was revision_requested, change back to pending
        if entry.status == 'revision_requested':
            entry.status = 'pending'
        
        entry.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Logbook entry updated successfully',
            'entry': entry.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/entries/<int:entry_id>/verify', methods=['PUT'])
def verify_logbook_entry(entry_id):
    """
    Verify logbook entry
    
    User Flow: Supervisor verifies logbook entry
    Validation Rules:
    - Entry must exist and be unverified
    - Supervisor must supervise this group
    - Feedback required (min 20 characters)
    - Signature required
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
        
        entry = LogbookEntry.query.get(entry_id)
        if not entry:
            return jsonify({'success': False, 'error': 'Logbook entry not found'}), 404
        
        if entry.status == 'verified':
            return jsonify({'success': False, 'error': 'Entry is already verified'}), 400
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        feedback = data.get('feedback', '').strip()
        signature = data.get('signature', '').strip()
        
        # Validate feedback (min 20 characters)
        if len(feedback) < 20:
            return jsonify({'success': False, 'error': 'Feedback must be at least 20 characters'}), 400
        
        # Validate signature
        if not signature:
            return jsonify({'success': False, 'error': 'Signature is required'}), 400
        
        # Verify supervisor supervises this group
        from models.supervision import Supervision
        from models.user import Faculty
        
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'User is not a faculty member'}), 403
        
        supervision = Supervision.query.filter_by(
            group_id=entry.group_id,
            supervisor_id=faculty.faculty_id
        ).first()
        
        if not supervision:
            return jsonify({'success': False, 'error': 'You do not supervise this group'}), 403
        
        # Update entry
        entry.supervisor_feedback = feedback
        entry.supervisor_signature = signature
        entry.rating = data.get('rating')
        entry.status = 'verified'
        entry.verified_at = datetime.utcnow()
        entry.verified_by = faculty.faculty_id
        entry.updated_at = datetime.utcnow()
        
        # Update supervision stats
        # (You can add a verified_logbook_entries counter to supervisions table if needed)
        
        # Create notifications for students
        students = Student.query.filter_by(group_id=entry.group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='logbook_entry_verified',
                    title='Logbook Entry Verified',
                    message=f'Your logbook entry has been verified. Supervisor Feedback: "{feedback[:100]}..."',
                    link_url='/student/logbook',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Logbook entry verified successfully',
            'entry': entry.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/entries/<int:entry_id>/revision', methods=['PUT'])
def request_revision(entry_id):
    """
    Request revision on logbook entry
    
    User Flow: Supervisor requests student to revise entry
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
        
        entry = LogbookEntry.query.get(entry_id)
        if not entry:
            return jsonify({'success': False, 'error': 'Logbook entry not found'}), 404
        
        data = request.get_json()
        feedback = data.get('feedback', '').strip()
        
        if len(feedback) < 20:
            return jsonify({'success': False, 'error': 'Feedback must be at least 20 characters'}), 400
        
        entry.supervisor_feedback = feedback
        entry.status = 'revision_requested'
        entry.updated_at = datetime.utcnow()
        
        # Create notifications for students
        students = Student.query.filter_by(group_id=entry.group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='logbook_revision_requested',
                    title='Logbook Revision Requested',
                    message=f'Your supervisor has requested revisions on your logbook entry. Feedback: "{feedback[:100]}..."',
                    link_url='/student/logbook',
                    priority='high'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Revision requested successfully',
            'entry': entry.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/entries/<int:entry_id>/reject', methods=['PUT'])
def reject_logbook_entry(entry_id):
    """
    Reject logbook entry
    
    User Flow: Supervisor rejects logbook entry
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
        
        entry = LogbookEntry.query.get(entry_id)
        if not entry:
            return jsonify({'success': False, 'error': 'Logbook entry not found'}), 404
        
        data = request.get_json()
        feedback = data.get('feedback', '').strip()
        
        if len(feedback) < 20:
            return jsonify({'success': False, 'error': 'Feedback must be at least 20 characters'}), 400
        
        entry.supervisor_feedback = feedback
        entry.status = 'rejected'
        entry.updated_at = datetime.utcnow()
        
        # Create notifications for students
        students = Student.query.filter_by(group_id=entry.group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='logbook_entry_rejected',
                    title='Logbook Entry Rejected',
                    message=f'Your logbook entry has been rejected. Feedback: "{feedback[:100]}..."',
                    link_url='/student/logbook',
                    priority='high'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Logbook entry rejected',
            'entry': entry.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
