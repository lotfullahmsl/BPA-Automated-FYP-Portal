"""
Supervisor routes for FYP Management System
Phase 4: Supervisor Assignment & Progress Monitoring

User Flow: Dr. Amna manages supervised groups
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Faculty, Student, User
from models.proposal import Proposal
from models.supervision import Supervision, Milestone, ProgressReport, Meeting
from models.group import Group
from models.notification import Notification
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



@bp.route('/auto-assign', methods=['POST'])
def auto_assign_supervisors():
    """
    Auto-assign supervisors using expertise matching algorithm
    
    User Flow: Dr. Tamim clicks "Run Auto-Assignment"
    Algorithm: Match proposal domain/keywords with faculty expertise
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
        
        data = request.get_json() or {}
        algorithm = data.get('algorithm', 'expertise_match')
        
        print(f"[AUTO-ASSIGN] Starting auto-assignment with algorithm: {algorithm}")
        
        # Step 1: Get all groups where has_supervisor = 0 and have approved proposals
        # Note: Only auto-assign to groups with approved proposals (need proposal data for matching)
        unassigned_groups = db.session.query(Group).join(
            Proposal, Group.group_id == Proposal.group_id
        ).filter(
            Proposal.status == 'approved',
            Group.has_supervisor == False
        ).all()
        
        print(f"[AUTO-ASSIGN] Found {len(unassigned_groups)} unassigned groups with approved proposals")
        
        # Get proposals for these groups
        unassigned_proposals = []
        for group in unassigned_groups:
            proposal = Proposal.query.filter_by(group_id=group.group_id).first()
            if proposal:
                unassigned_proposals.append(proposal)
        
        print(f"[AUTO-ASSIGN] Found {len(unassigned_proposals)} proposals for unassigned groups")
        
        if not unassigned_proposals:
            return jsonify({
                'success': True,
                'message': 'No groups with approved proposals available for auto-assignment',
                'assignments': [],
                'count': 0
            }), 200
        
        # Step 2: Get all available faculty
        available_faculty = Faculty.query.filter(
            Faculty.is_available_supervisor == True
        ).all()
        
        # Filter faculty who haven't exceeded max load
        available_faculty = [f for f in available_faculty if f.current_supervision_count < f.max_supervision_load]
        
        print(f"[AUTO-ASSIGN] Found {len(available_faculty)} available faculty")
        
        if not available_faculty:
            return jsonify({'success': False, 'error': 'No available faculty for supervision'}), 400
        
        # Step 3: Calculate match scores and assign
        assignments = []
        
        for proposal in unassigned_proposals:
            best_match = None
            best_score = 0
            
            # Extract proposal keywords
            proposal_keywords = []
            if proposal.domain:
                proposal_keywords.append(proposal.domain.lower())
            
            # Add keywords from title and problem statement
            title_words = proposal.title.lower().split()
            proposal_keywords.extend([w for w in title_words if len(w) > 4])
            
            print(f"[AUTO-ASSIGN] Group {proposal.group_id}: Keywords = {proposal_keywords[:5]}")
            
            # Calculate match score with each faculty
            for faculty in available_faculty:
                if faculty.current_supervision_count >= faculty.max_supervision_load:
                    continue
                
                match_score = 0
                expertise = faculty.expertise_areas or []
                
                # Convert expertise to lowercase for comparison
                expertise_lower = [e.lower() for e in expertise]
                
                # Calculate keyword overlap
                for keyword in proposal_keywords:
                    for exp in expertise_lower:
                        if keyword in exp or exp in keyword:
                            match_score += 1
                
                # Normalize score to percentage
                if proposal_keywords:
                    match_percentage = min(100, (match_score / len(proposal_keywords)) * 100)
                else:
                    match_percentage = 50  # Default if no keywords
                
                # Bonus for lower current load (load balancing)
                load_bonus = (faculty.max_supervision_load - faculty.current_supervision_count) * 2
                final_score = match_percentage + load_bonus
                
                if final_score > best_score:
                    best_score = final_score
                    best_match = faculty
            
            if best_match:
                # Create supervision record
                supervision = Supervision(
                    group_id=proposal.group_id,
                    supervisor_id=best_match.faculty_id,
                    assigned_date=datetime.utcnow(),
                    status='active'
                )
                db.session.add(supervision)
                
                # Update faculty load
                best_match.current_supervision_count += 1
                
                # Update group supervisor info
                group = Group.query.filter_by(group_id=proposal.group_id).first()
                if group:
                    group.supervisor_id = best_match.faculty_id
                    group.supervisor_name = f"{best_match.user.first_name} {best_match.user.last_name}"
                    group.supervisor_assigned_at = datetime.utcnow()
                    group.has_supervisor = True
                
                assignment_data = {
                    'group_id': proposal.group_id,
                    'project_title': proposal.title,
                    'supervisor_id': best_match.faculty_id,
                    'supervisor_name': f"{best_match.user.first_name} {best_match.user.last_name}",
                    'match_score': round(best_score, 2),
                    'assigned_date': datetime.utcnow().isoformat()
                }
                
                assignments.append(assignment_data)
                
                print(f"[AUTO-ASSIGN] Assigned Group {proposal.group_id} → {assignment_data['supervisor_name']} (Score: {best_score:.2f})")
                
                # Create notifications for students
                students = Student.query.filter_by(group_id=proposal.group_id).all()
                for student in students:
                    if student.user:
                        notification = Notification(
                            user_id=student.user_id,
                            notification_type='supervisor_assigned',
                            title='Supervisor Assigned!',
                            message=f'Your FYP supervisor has been assigned: {assignment_data["supervisor_name"]}. Check your email for contact details.',
                            link_url='/student/dashboard',
                            priority='high'
                        )
                        db.session.add(notification)
                
                # Create notification for supervisor
                if best_match.user:
                    notification = Notification(
                        user_id=best_match.user_id,
                        notification_type='group_assigned',
                        title='New FYP Group Assigned',
                        message=f'You have been assigned as supervisor for: {proposal.title}',
                        link_url='/supervisor/students',
                        priority='high'
                    )
                    db.session.add(notification)
        
        # Commit all assignments
        db.session.commit()
        
        print(f"[AUTO-ASSIGN] Successfully assigned {len(assignments)} groups")
        
        return jsonify({
            'success': True,
            'message': f'Successfully assigned {len(assignments)} groups',
            'assignments': assignments,
            'count': len(assignments)
        }), 200
    
    except Exception as e:
        db.session.rollback()
        print(f"[AUTO-ASSIGN ERROR] {str(e)}")
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/unassigned-groups', methods=['GET'])
def get_unassigned_groups():
    """
    Get all groups without supervisors (regardless of proposal status)
    Uses student_groups.has_supervisor = 0 to find unassigned groups
    
    User Flow: Coordinator sees list of ALL groups needing supervisors
    Note: Groups can be assigned supervisors even before proposal submission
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
            
            print(f"[UNASSIGNED-GROUPS] User ID: {user_id}, Role: {user_role}")
            
            if user_role not in ['coordinator', 'admin']:
                return jsonify({'success': False, 'error': f'Access denied. Coordinators only. Your role: {user_role}'}), 403
        except Exception as e:
            print(f"[UNASSIGNED-GROUPS] Token error: {str(e)}")
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get ALL groups where has_supervisor = 0 (regardless of proposal status)
        # This allows supervisors to be assigned early, even before proposal submission
        unassigned_groups = Group.query.filter(
            Group.has_supervisor == False,
            Group.is_active == True
        ).all()
        
        print(f"[UNASSIGNED-GROUPS] Found {len(unassigned_groups)} unassigned groups")
        
        groups = []
        for group in unassigned_groups:
            # Get proposal (may not exist yet)
            proposal = Proposal.query.filter_by(group_id=group.group_id).first()
            
            # Get students
            students = Student.query.filter_by(group_id=group.group_id).all()
            
            group_data = {
                'group_id': group.group_id,
                'proposal_id': proposal.proposal_id if proposal else None,
                'project_title': proposal.title if proposal else 'No proposal submitted yet',
                'domain': proposal.domain if proposal else 'Not specified',
                'proposal_status': proposal.status if proposal else 'not_submitted',
                'members_count': len(students),
                'members': [
                    {
                        'name': f"{s.user.first_name} {s.user.last_name}",
                        'email': s.user.email,
                        'registration': s.registration_number
                    } for s in students if s.user
                ],
                'approval_date': proposal.approval_date.isoformat() if proposal and proposal.approval_date else None
            }
            
            groups.append(group_data)
        
        return jsonify({
            'success': True,
            'groups': groups,
            'count': len(groups)
        }), 200
    
    except Exception as e:
        print(f"[UNASSIGNED-GROUPS ERROR] {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/available-faculty', methods=['GET'])
def get_available_faculty():
    """
    Get all faculty available for supervision
    
    User Flow: Coordinator sees list of available supervisors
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
        
        # Get available faculty
        faculty_members = Faculty.query.filter(
            Faculty.is_available_supervisor == True
        ).all()
        
        faculty_list = []
        for faculty in faculty_members:
            if faculty.user:
                faculty_data = {
                    'faculty_id': faculty.faculty_id,
                    'name': f"{faculty.user.first_name} {faculty.user.last_name}",
                    'email': faculty.user.email,
                    'designation': faculty.designation,
                    'department': faculty.department,
                    'expertise_areas': faculty.expertise_areas or [],
                    'current_load': faculty.current_supervision_count,
                    'max_load': faculty.max_supervision_load,
                    'available_slots': faculty.max_supervision_load - faculty.current_supervision_count,
                    'is_available': faculty.current_supervision_count < faculty.max_supervision_load
                }
                faculty_list.append(faculty_data)
        
        return jsonify({
            'success': True,
            'faculty': faculty_list,
            'count': len(faculty_list)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/assignments', methods=['POST'])
def manual_assign_supervisor():
    """
    Manually assign supervisor to a group (Coordinator)
    
    User Flow: Dr. Tamim manually assigns Dr. Amna to a specific group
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
        
        # Validate group exists
        group = Group.query.filter_by(group_id=group_id).first()
        if not group:
            return jsonify({'success': False, 'error': 'Group not found'}), 404
        
        # Check if proposal exists (optional - supervisor can be assigned before proposal)
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        
        # Validate supervisor exists and is available
        supervisor = Faculty.query.get(supervisor_id)
        if not supervisor:
            return jsonify({'success': False, 'error': 'Supervisor not found'}), 404
        
        if not supervisor.is_available_supervisor:
            return jsonify({'success': False, 'error': 'This faculty member is not available for supervision'}), 400
        
        if supervisor.current_supervision_count >= supervisor.max_supervision_load:
            return jsonify({'success': False, 'error': f'Supervisor has reached maximum load ({supervisor.max_supervision_load} groups)'}), 400
        
        # Check if supervisor already assigned
        existing = Supervision.query.filter_by(group_id=group_id).first()
        if existing:
            return jsonify({'success': False, 'error': 'Supervisor already assigned to this group'}), 400
        
        # Create supervision
        supervision = Supervision(
            group_id=group_id,
            supervisor_id=supervisor_id,
            assigned_date=datetime.utcnow(),
            status='active'
        )
        db.session.add(supervision)
        
        # Update faculty load
        supervisor.current_supervision_count += 1
        
        # Update group supervisor info
        group.supervisor_id = supervisor_id
        group.supervisor_name = f"{supervisor.user.first_name} {supervisor.user.last_name}"
        group.supervisor_assigned_at = datetime.utcnow()
        group.has_supervisor = True
        
        # Create notifications for students
        students = Student.query.filter_by(group_id=group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='supervisor_assigned',
                    title='Supervisor Assigned!',
                    message=f'Your FYP supervisor has been assigned: {group.supervisor_name}',
                    link_url='/student/dashboard',
                    priority='high'
                )
                db.session.add(notification)
        
        # Create notification for supervisor
        if supervisor.user:
            project_title = proposal.title if proposal else f"Group {group_id}"
            notification = Notification(
                user_id=supervisor.user_id,
                notification_type='group_assigned',
                title='New FYP Group Assigned',
                message=f'You have been assigned as supervisor for: {project_title}',
                link_url='/supervisor/students',
                priority='high'
            )
            db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Supervisor assigned successfully',
            'assignment': {
                'supervision_id': supervision.supervision_id,
                'group_id': group_id,
                'supervisor_id': supervisor_id,
                'supervisor_name': group.supervisor_name if group else None,
                'assigned_date': supervision.assigned_date.isoformat()
            }
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
