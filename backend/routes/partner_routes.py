"""
Partner Request Routes for FYP Management System
New Feature: Group Formation System

Endpoints:
- GET /api/partners/eligible - Get eligible students for partner requests
- POST /api/partners/request - Send a partner request
- GET /api/partners/sent - Get sent requests
- GET /api/partners/received - Get received requests
- POST /api/partners/accept/<request_id> - Accept a partner request
- POST /api/partners/reject/<request_id> - Reject a partner request
- DELETE /api/partners/cancel/<request_id> - Cancel a sent request
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import db, Student
from models.group import Group, PartnerRequest
from utils.decorators import require_role
from sqlalchemy import and_, or_
from datetime import datetime

partner_bp = Blueprint('partner', __name__)


@partner_bp.route('/eligible', methods=['GET'])
@jwt_required()
@require_role(['student'])
def get_eligible_partners():
    """
    Get list of eligible students for partner requests
    
    Rules:
    - Same semester
    - Same department/program
    - No group yet (group_id IS NULL)
    - Eligible for FYP
    - Not already requested
    - Not the current user
    """
    try:
        # Get current student info
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        
        if not student:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        if student.group_id is not None:
            return jsonify({'success': False, 'message': 'You already have a group'}), 400
        
        # Get IDs of students already requested (sent or received pending requests)
        sent_request_ids = db.session.query(PartnerRequest.receiver_id).filter(
            and_(
                PartnerRequest.sender_id == student.student_id,
                PartnerRequest.status == 'pending'
            )
        ).all()
        sent_request_ids = [r[0] for r in sent_request_ids]
        
        received_request_ids = db.session.query(PartnerRequest.sender_id).filter(
            and_(
                PartnerRequest.receiver_id == student.student_id,
                PartnerRequest.status == 'pending'
            )
        ).all()
        received_request_ids = [r[0] for r in received_request_ids]
        
        excluded_ids = sent_request_ids + received_request_ids + [student.student_id]
        
        # Query eligible students
        eligible_students = Student.query.join(Student.user).filter(
            and_(
                Student.semester == student.semester,
                Student.program == student.program,
                Student.group_id.is_(None),
                Student.is_eligible_fyp == True,
                Student.student_id.notin_(excluded_ids)
            )
        ).all()
        
        # Format response
        students_list = []
        for s in eligible_students:
            students_list.append({
                'student_id': s.student_id,
                'registration_number': s.registration_number,
                'name': f"{s.user.first_name} {s.user.last_name}",
                'email': s.user.email,
                'program': s.program,
                'semester': s.semester,
                'cgpa': float(s.cgpa) if s.cgpa else None
            })
        
        return jsonify({
            'success': True,
            'count': len(students_list),
            'students': students_list
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/request', methods=['POST'])
@jwt_required()
@require_role(['student'])
def send_partner_request():
    """
    Send a partner request to another student
    
    Required JSON:
    - receiver_id: Student ID to send request to
    - message: Optional message (optional)
    """
    try:
        data = request.get_json()
        receiver_id = data.get('receiver_id')
        message = data.get('message', '')
        
        if not receiver_id:
            return jsonify({'success': False, 'message': 'Receiver ID is required'}), 400
        
        # Get sender student
        user_id = get_jwt_identity()
        sender = Student.query.filter_by(user_id=user_id).first()
        if not sender:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        if sender.group_id is not None:
            return jsonify({'success': False, 'message': 'You already have a group'}), 400
        
        # Get receiver student
        receiver = Student.query.get(receiver_id)
        if not receiver:
            return jsonify({'success': False, 'message': 'Receiver student not found'}), 404
        
        if receiver.group_id is not None:
            return jsonify({'success': False, 'message': 'Receiver already has a group'}), 400
        
        # Validate same semester and program
        if sender.semester != receiver.semester:
            return jsonify({'success': False, 'message': 'Can only send requests to students in same semester'}), 400
        
        if sender.program != receiver.program:
            return jsonify({'success': False, 'message': 'Can only send requests to students in same program'}), 400
        
        # Check if request already exists
        existing_request = PartnerRequest.query.filter(
            or_(
                and_(PartnerRequest.sender_id == sender.student_id, PartnerRequest.receiver_id == receiver_id),
                and_(PartnerRequest.sender_id == receiver_id, PartnerRequest.receiver_id == sender.student_id)
            ),
            PartnerRequest.status == 'pending'
        ).first()
        
        if existing_request:
            return jsonify({'success': False, 'message': 'A pending request already exists between you and this student'}), 400
        
        # Create new request
        new_request = PartnerRequest(
            sender_id=sender.student_id,
            receiver_id=receiver_id,
            message=message,
            status='pending'
        )
        
        db.session.add(new_request)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Partner request sent successfully',
            'request': new_request.to_dict(include_user_details=True)
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/sent', methods=['GET'])
@jwt_required()
@require_role(['student'])
def get_sent_requests():
    """Get all requests sent by current student"""
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        requests = PartnerRequest.query.filter_by(sender_id=student.student_id).order_by(
            PartnerRequest.sent_at.desc()
        ).all()
        
        requests_list = [r.to_dict(include_user_details=True) for r in requests]
        
        return jsonify({
            'success': True,
            'count': len(requests_list),
            'requests': requests_list
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/received', methods=['GET'])
@jwt_required()
@require_role(['student'])
def get_received_requests():
    """Get all pending requests received by current student"""
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        requests = PartnerRequest.query.filter_by(
            receiver_id=student.student_id,
            status='pending'
        ).order_by(PartnerRequest.sent_at.desc()).all()
        
        requests_list = [r.to_dict(include_user_details=True) for r in requests]
        
        return jsonify({
            'success': True,
            'count': len(requests_list),
            'requests': requests_list
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/accept/<int:request_id>', methods=['POST'])
@jwt_required()
@require_role(['student'])
def accept_partner_request(request_id):
    """
    Accept a partner request
    
    This will:
    1. Create a new group (or use sender's group if exists)
    2. Assign both students to the group
    3. Mark request as accepted
    4. Cancel all other pending requests for both students
    """
    try:
        # Get the request
        partner_request = PartnerRequest.query.get(request_id)
        if not partner_request:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
        
        # Verify current user is the receiver
        user_id = get_jwt_identity()
        receiver = Student.query.filter_by(user_id=user_id).first()
        if not receiver or receiver.student_id != partner_request.receiver_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
        if partner_request.status != 'pending':
            return jsonify({'success': False, 'message': 'Request is no longer pending'}), 400
        
        # Get sender
        sender = Student.query.get(partner_request.sender_id)
        if not sender:
            return jsonify({'success': False, 'message': 'Sender not found'}), 404
        
        # Check if either student already has a group
        if receiver.group_id is not None:
            return jsonify({'success': False, 'message': 'You already have a group'}), 400
        
        if sender.group_id is not None:
            return jsonify({'success': False, 'message': 'Sender already has a group'}), 400
        
        # Create new group
        new_group = Group(
            created_by=sender.user_id,
            current_member_count=2,
            max_members=2
        )
        db.session.add(new_group)
        db.session.flush()  # Get the group_id
        
        # Assign both students to the group
        sender.group_id = new_group.group_id
        receiver.group_id = new_group.group_id
        
        # Accept the request
        partner_request.accept()
        
        # Cancel all other pending requests for both students
        PartnerRequest.query.filter(
            or_(
                and_(PartnerRequest.sender_id.in_([sender.student_id, receiver.student_id])),
                and_(PartnerRequest.receiver_id.in_([sender.student_id, receiver.student_id]))
            ),
            PartnerRequest.status == 'pending',
            PartnerRequest.request_id != request_id
        ).update({'status': 'cancelled'}, synchronize_session=False)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Partner request accepted! Group created successfully',
            'group': new_group.to_dict(),
            'request': partner_request.to_dict(include_user_details=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/reject/<int:request_id>', methods=['POST'])
@jwt_required()
@require_role(['student'])
def reject_partner_request(request_id):
    """Reject a partner request"""
    try:
        partner_request = PartnerRequest.query.get(request_id)
        if not partner_request:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
        
        # Verify current user is the receiver
        user_id = get_jwt_identity()
        receiver = Student.query.filter_by(user_id=user_id).first()
        if not receiver or receiver.student_id != partner_request.receiver_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
        if partner_request.status != 'pending':
            return jsonify({'success': False, 'message': 'Request is no longer pending'}), 400
        
        partner_request.reject()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Partner request rejected',
            'request': partner_request.to_dict(include_user_details=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/cancel/<int:request_id>', methods=['DELETE'])
@jwt_required()
@require_role(['student'])
def cancel_partner_request(request_id):
    """Cancel a sent partner request"""
    try:
        partner_request = PartnerRequest.query.get(request_id)
        if not partner_request:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
        
        # Verify current user is the sender
        user_id = get_jwt_identity()
        sender = Student.query.filter_by(user_id=user_id).first()
        if not sender or sender.student_id != partner_request.sender_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
        if partner_request.status != 'pending':
            return jsonify({'success': False, 'message': 'Can only cancel pending requests'}), 400
        
        partner_request.cancel()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Partner request cancelled',
            'request': partner_request.to_dict(include_user_details=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500



@partner_bp.route('/supervisors/available', methods=['GET'])
@jwt_required()
@require_role(['student'])
def get_available_supervisors():
    """
    Get list of available supervisors for selection
    
    Returns faculty members who:
    - Are marked as available for supervision
    - Have not exceeded their maximum load
    """
    try:
        from models.user import Faculty
        
        # Get all available supervisors
        supervisors = Faculty.query.filter(
            Faculty.is_available_supervisor == True
        ).filter(
            Faculty.current_supervision_count < Faculty.max_supervision_load
        ).all()
        
        supervisors_list = []
        for supervisor in supervisors:
            # Handle expertise_areas - could be string or list
            if supervisor.expertise_areas:
                if isinstance(supervisor.expertise_areas, str):
                    expertise = supervisor.expertise_areas.split(',')
                elif isinstance(supervisor.expertise_areas, list):
                    expertise = supervisor.expertise_areas
                else:
                    expertise = []
            else:
                expertise = []
            
            supervisors_list.append({
                'faculty_id': supervisor.faculty_id,
                'name': f"{supervisor.user.first_name} {supervisor.user.last_name}",
                'email': supervisor.user.email,
                'designation': supervisor.designation,
                'department': supervisor.department,
                'expertise_areas': expertise,
                'current_load': supervisor.current_supervision_count,
                'max_load': supervisor.max_supervision_load,
                'available_slots': supervisor.max_supervision_load - supervisor.current_supervision_count
            })
        
        return jsonify({
            'success': True,
            'count': len(supervisors_list),
            'supervisors': supervisors_list
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/supervisor/request', methods=['POST'])
@jwt_required()
@require_role(['student'])
def request_supervisor():
    """
    Send a supervisor request (not direct assignment - requires supervisor approval)
    
    Required JSON:
    - supervisor_id: Faculty ID to send request to
    - message: Optional message (optional)
    
    Business Rules:
    - Student must have a group
    - Group must not already have a supervisor
    - Can only have ONE pending request at a time
    - Supervisor must accept the request
    """
    try:
        from models.user import Faculty
        from models.group import SupervisorRequest
        
        data = request.get_json()
        supervisor_id = data.get('supervisor_id')
        message = data.get('message', '')
        
        if not supervisor_id:
            return jsonify({'success': False, 'message': 'Supervisor ID is required'}), 400
        
        # Get current student
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        
        if not student:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        if student.group_id is None:
            return jsonify({'success': False, 'message': 'You must form a group first'}), 400
        
        # Get the group
        group = Group.query.get(student.group_id)
        if not group:
            return jsonify({'success': False, 'message': 'Group not found'}), 404
        
        if group.has_supervisor == 1:
            return jsonify({'success': False, 'message': 'Group already has a supervisor assigned'}), 400
        
        # Check if group already has a pending request
        existing_pending = SupervisorRequest.query.filter_by(
            group_id=group.group_id,
            status='pending'
        ).first()
        
        if existing_pending:
            return jsonify({'success': False, 'message': 'You already have a pending supervisor request. Please wait for response or cancel it first.'}), 400
        
        # Get the supervisor
        supervisor = Faculty.query.get(supervisor_id)
        if not supervisor:
            return jsonify({'success': False, 'message': 'Supervisor not found'}), 404
        
        if not supervisor.is_available_supervisor:
            return jsonify({'success': False, 'message': 'This supervisor is not available for supervision'}), 400
        
        if supervisor.current_supervision_count >= supervisor.max_supervision_load:
            return jsonify({'success': False, 'message': 'This supervisor has reached maximum capacity'}), 400
        
        # Create supervisor request
        new_request = SupervisorRequest(
            group_id=group.group_id,
            supervisor_id=supervisor_id,
            message=message,
            status='pending'
        )
        
        db.session.add(new_request)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Supervisor request sent successfully. Waiting for supervisor approval.',
            'request': new_request.to_dict(include_details=True)
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/group/status', methods=['GET'])
@jwt_required()
@require_role(['student'])
def get_group_status():
    """
    Get current group status including supervisor selection status
    
    Returns:
    - has_group: boolean
    - has_supervisor: boolean
    - group_details: if group exists
    - can_access_dashboard: boolean
    """
    try:
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        
        if not student:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        has_group = student.group_id is not None
        group_details = None
        has_supervisor = False
        
        if has_group:
            group = Group.query.get(student.group_id)
            if group:
                group_details = group.to_dict()
                has_supervisor = group.has_supervisor == 1
        
        can_access_dashboard = has_group and has_supervisor
        
        return jsonify({
            'success': True,
            'has_group': has_group,
            'has_supervisor': has_supervisor,
            'can_access_dashboard': can_access_dashboard,
            'group': group_details
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500



# ============================================
# SUPERVISOR ENDPOINTS (for faculty)
# ============================================

@partner_bp.route('/supervisor/requests/pending', methods=['GET'])
@jwt_required()
@require_role(['supervisor', 'faculty'])
def get_supervisor_pending_requests():
    """
    Get all pending supervisor requests for current faculty member
    """
    try:
        from models.user import Faculty
        from models.group import SupervisorRequest
        
        user_id = get_jwt_identity()
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        
        if not faculty:
            return jsonify({'success': False, 'message': 'Faculty record not found'}), 404
        
        # Get all pending requests
        requests = SupervisorRequest.query.filter_by(
            supervisor_id=faculty.faculty_id,
            status='pending'
        ).order_by(SupervisorRequest.requested_at.desc()).all()
        
        requests_list = [r.to_dict(include_details=True) for r in requests]
        
        return jsonify({
            'success': True,
            'count': len(requests_list),
            'requests': requests_list
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/supervisor/requests/accept/<int:request_id>', methods=['POST'])
@jwt_required()
@require_role(['supervisor', 'faculty'])
def accept_supervisor_request(request_id):
    """
    Accept a supervisor request
    
    This will:
    1. Update request status to 'accepted'
    2. Assign supervisor to the group
    3. Set has_supervisor = 1
    4. Increment supervisor's load
    5. Reject all other pending requests for this group
    """
    try:
        from models.user import Faculty
        from models.group import SupervisorRequest
        
        # Get the request
        supervisor_request = SupervisorRequest.query.get(request_id)
        if not supervisor_request:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
        
        # Verify current user is the supervisor
        user_id = get_jwt_identity()
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty or faculty.faculty_id != supervisor_request.supervisor_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
        if supervisor_request.status != 'pending':
            return jsonify({'success': False, 'message': 'Request is no longer pending'}), 400
        
        # Check if supervisor still has capacity
        if faculty.current_supervision_count >= faculty.max_supervision_load:
            return jsonify({'success': False, 'message': 'You have reached maximum supervision capacity'}), 400
        
        # Get the group
        group = Group.query.get(supervisor_request.group_id)
        if not group:
            return jsonify({'success': False, 'message': 'Group not found'}), 404
        
        if group.has_supervisor == 1:
            return jsonify({'success': False, 'message': 'Group already has a supervisor'}), 400
        
        # Accept the request
        supervisor_request.accept()
        
        # Assign supervisor to group
        group.supervisor_id = faculty.faculty_id
        group.supervisor_name = f"{faculty.user.first_name} {faculty.user.last_name}"
        group.supervisor_assigned_at = datetime.utcnow()
        group.has_supervisor = 1
        
        # Increment supervisor's load
        faculty.current_supervision_count += 1
        
        # Reject all other pending requests for this group
        SupervisorRequest.query.filter(
            SupervisorRequest.group_id == group.group_id,
            SupervisorRequest.status == 'pending',
            SupervisorRequest.request_id != request_id
        ).update({'status': 'rejected', 'responded_at': datetime.utcnow()}, synchronize_session=False)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Supervisor request accepted! You are now supervising this group.',
            'request': supervisor_request.to_dict(include_details=True),
            'group': group.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/supervisor/requests/reject/<int:request_id>', methods=['POST'])
@jwt_required()
@require_role(['supervisor', 'faculty'])
def reject_supervisor_request(request_id):
    """
    Reject a supervisor request
    """
    try:
        from models.user import Faculty
        from models.group import SupervisorRequest
        
        supervisor_request = SupervisorRequest.query.get(request_id)
        if not supervisor_request:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
        
        # Verify current user is the supervisor
        user_id = get_jwt_identity()
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty or faculty.faculty_id != supervisor_request.supervisor_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
        if supervisor_request.status != 'pending':
            return jsonify({'success': False, 'message': 'Request is no longer pending'}), 400
        
        supervisor_request.reject()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Supervisor request rejected',
            'request': supervisor_request.to_dict(include_details=True)
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500


# ============================================
# STUDENT ENDPOINTS (for checking request status)
# ============================================

@partner_bp.route('/supervisor/requests/my-request', methods=['GET'])
@jwt_required()
@require_role(['student'])
def get_my_supervisor_request():
    """
    Get current group's supervisor request status
    """
    try:
        from models.group import SupervisorRequest
        
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        
        if not student:
            return jsonify({'success': False, 'message': 'Student record not found'}), 404
        
        if student.group_id is None:
            return jsonify({'success': False, 'message': 'You must form a group first', 'has_request': False}), 200
        
        # Get pending request for this group
        pending_request = SupervisorRequest.query.filter_by(
            group_id=student.group_id,
            status='pending'
        ).first()
        
        if not pending_request:
            return jsonify({
                'success': True,
                'has_request': False,
                'message': 'No pending supervisor request'
            }), 200
        
        return jsonify({
            'success': True,
            'has_request': True,
            'request': pending_request.to_dict(include_details=True)
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500


@partner_bp.route('/supervisor/requests/cancel/<int:request_id>', methods=['DELETE'])
@jwt_required()
@require_role(['student'])
def cancel_supervisor_request(request_id):
    """
    Cancel a pending supervisor request (students can cancel their own requests)
    """
    try:
        from models.group import SupervisorRequest
        
        supervisor_request = SupervisorRequest.query.get(request_id)
        if not supervisor_request:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
        
        # Verify current user is in the group that sent the request
        user_id = get_jwt_identity()
        student = Student.query.filter_by(user_id=user_id).first()
        if not student or student.group_id != supervisor_request.group_id:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
        if supervisor_request.status != 'pending':
            return jsonify({'success': False, 'message': 'Can only cancel pending requests'}), 400
        
        # Delete the request (or you can add a 'cancelled' status if you want to keep history)
        db.session.delete(supervisor_request)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Supervisor request cancelled'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
