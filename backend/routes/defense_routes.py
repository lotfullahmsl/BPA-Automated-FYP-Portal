"""
Defense routes for FYP Management System
Guide's Phase 3: Proposal Defense Scheduling

User Flow: Schedule and manage proposal defense presentations
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Faculty, Student, User
from models.proposal import Proposal
from models.defense import ProposalDefense, DefensePanel, DefenseEvaluation
from services.email_service import send_defense_invitation_email, send_defense_result_email
from datetime import datetime, time

bp = Blueprint('defenses', __name__)


@bp.route('/eligible-groups/<defense_type>', methods=['GET'])
def get_eligible_groups(defense_type):
    """
    Get groups eligible for a specific defense type
    
    User Flow: Coordinator sees which groups can schedule next defense
    
    Eligibility Rules:
    - proposal: All approved proposals
    - srs: Groups that passed proposal defense
    - initial: Groups that passed SRS defense
    - midterm: Groups that passed initial defense
    - final: Groups that passed midterm defense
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
        
        eligible_groups = []
        
        if defense_type == 'proposal':
            # All approved proposals
            proposals = Proposal.query.filter_by(status='approved').all()
            for proposal in proposals:
                # Check if proposal defense not yet scheduled
                existing = ProposalDefense.query.filter_by(
                    proposal_id=proposal.proposal_id,
                    defense_type='proposal'
                ).first()
                if not existing:
                    eligible_groups.append({
                        'proposal_id': proposal.proposal_id,
                        'group_id': proposal.group_id,
                        'title': proposal.title,
                        'domain': proposal.domain
                    })
        
        elif defense_type == 'srs':
            # Groups that completed proposal defense
            # Query all proposal defenses with status='completed'
            proposal_defenses = ProposalDefense.query.filter(
                ProposalDefense.defense_type == 'proposal',
                ProposalDefense.status == 'completed'
            ).all()
            
            for defense in proposal_defenses:
                # Check if SRS defense not yet scheduled for this proposal
                existing = ProposalDefense.query.filter(
                    ProposalDefense.proposal_id == defense.proposal_id,
                    ProposalDefense.defense_type == 'srs'
                ).first()
                
                if not existing and defense.proposal:
                    eligible_groups.append({
                        'proposal_id': defense.proposal.proposal_id,
                        'group_id': defense.proposal.group_id,
                        'title': defense.proposal.title,
                        'domain': defense.proposal.domain,
                        'proposal_defense_score': defense.average_score,
                        'proposal_defense_result': defense.result
                    })
        
        elif defense_type == 'initial':
            # Groups that completed SRS defense AND Supervisor Evaluation #1
            from models.supervisor_evaluation import SupervisorEvaluation
            
            srs_defenses = ProposalDefense.query.filter(
                ProposalDefense.defense_type == 'srs',
                ProposalDefense.status == 'completed'
            ).all()
            
            for defense in srs_defenses:
                # Check if initial defense not yet scheduled
                existing = ProposalDefense.query.filter(
                    ProposalDefense.proposal_id == defense.proposal_id,
                    ProposalDefense.defense_type == 'initial'
                ).first()
                
                if not existing and defense.proposal:
                    # Check if Supervisor Evaluation #1 is completed
                    eval_1 = SupervisorEvaluation.query.filter_by(
                        group_id=defense.proposal.group_id,
                        evaluation_number=1,
                        status='submitted'
                    ).first()
                    
                    if eval_1:
                        eligible_groups.append({
                            'proposal_id': defense.proposal.proposal_id,
                            'group_id': defense.proposal.group_id,
                            'title': defense.proposal.title,
                            'domain': defense.proposal.domain,
                            'srs_score': defense.average_score,
                            'srs_result': defense.result,
                            'supervisor_eval_1': eval_1.total_marks
                        })
        
        elif defense_type == 'midterm':
            # Groups that completed initial defense AND Supervisor Evaluation #2
            from models.supervisor_evaluation import SupervisorEvaluation
            
            initial_defenses = ProposalDefense.query.filter(
                ProposalDefense.defense_type == 'initial',
                ProposalDefense.status == 'completed'
            ).all()
            
            for defense in initial_defenses:
                # Check if midterm defense not yet scheduled
                existing = ProposalDefense.query.filter(
                    ProposalDefense.proposal_id == defense.proposal_id,
                    ProposalDefense.defense_type == 'midterm'
                ).first()
                
                if not existing and defense.proposal:
                    # Check if Supervisor Evaluation #2 is completed
                    eval_2 = SupervisorEvaluation.query.filter_by(
                        group_id=defense.proposal.group_id,
                        evaluation_number=2,
                        status='submitted'
                    ).first()
                    
                    if eval_2:
                        eligible_groups.append({
                            'proposal_id': defense.proposal.proposal_id,
                            'group_id': defense.proposal.group_id,
                            'title': defense.proposal.title,
                            'domain': defense.proposal.domain,
                            'initial_defense_score': defense.average_score,
                            'initial_defense_result': defense.result,
                            'supervisor_eval_2': eval_2.total_marks
                        })
        
        elif defense_type == 'final':
            # Groups that completed midterm defense AND Supervisor Evaluation #3
            from models.supervisor_evaluation import SupervisorEvaluation
            
            midterm_defenses = ProposalDefense.query.filter(
                ProposalDefense.defense_type == 'midterm',
                ProposalDefense.status == 'completed'
            ).all()
            
            for defense in midterm_defenses:
                # Check if final defense not yet scheduled
                existing = ProposalDefense.query.filter_by(
                    proposal_id=defense.proposal_id,
                    defense_type='final'
                ).first()
                
                if not existing and defense.proposal:
                    # Check if Supervisor Evaluation #3 is completed
                    eval_3 = SupervisorEvaluation.query.filter_by(
                        group_id=defense.proposal.group_id,
                        evaluation_number=3,
                        status='submitted'
                    ).first()
                    
                    if eval_3:
                        eligible_groups.append({
                            'proposal_id': defense.proposal.proposal_id,
                            'group_id': defense.proposal.group_id,
                            'title': defense.proposal.title,
                            'domain': defense.proposal.domain,
                            'midterm_defense_score': defense.average_score,
                            'midterm_defense_result': defense.result,
                            'supervisor_eval_3': eval_3.total_marks
                        })
        
        elif defense_type == 'thesis':
            # Groups that completed final defense AND Supervisor Evaluation #4
            from models.supervisor_evaluation import SupervisorEvaluation
            
            final_defenses = ProposalDefense.query.filter(
                ProposalDefense.defense_type == 'final',
                ProposalDefense.status == 'completed'
            ).all()
            
            for defense in final_defenses:
                # Check if thesis defense not yet scheduled
                existing = ProposalDefense.query.filter_by(
                    proposal_id=defense.proposal_id,
                    defense_type='thesis'
                ).first()
                
                if not existing and defense.proposal:
                    # Check if Supervisor Evaluation #4 is completed
                    eval_4 = SupervisorEvaluation.query.filter_by(
                        group_id=defense.proposal.group_id,
                        evaluation_number=4,
                        status='submitted'
                    ).first()
                    
                    if eval_4:
                        eligible_groups.append({
                            'proposal_id': defense.proposal.proposal_id,
                            'group_id': defense.proposal.group_id,
                            'title': defense.proposal.title,
                            'domain': defense.proposal.domain,
                            'final_defense_score': defense.average_score,
                            'final_defense_result': defense.result,
                            'supervisor_eval_4': eval_4.total_marks
                        })
        
        return jsonify({
            'success': True,
            'groups': eligible_groups,
            'count': len(eligible_groups)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/schedule', methods=['POST'])
def schedule_defense():
    """
    Schedule defense (Coordinator only)
    
    Supports multiple defense types:
    - proposal: Proposal defense (Phase 3)
    - initial: Initial defense (30% weight)
    - midterm: Midterm defense (30% weight)
    - final: Final defense (40% weight)
    
    User Flow: Dr. Tamim schedules defense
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
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Validate required fields
        required_fields = ['proposal_id', 'defense_date', 'defense_time', 'location']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        # Get defense type (default: proposal)
        defense_type = data.get('defense_type', 'proposal')
        valid_types = ['proposal', 'srs', 'initial', 'midterm', 'final', 'thesis']
        if defense_type not in valid_types:
            return jsonify({'success': False, 'error': f'Invalid defense_type. Must be one of: {", ".join(valid_types)}'}), 400
        
        # Validate proposal exists
        proposal = Proposal.query.get(data['proposal_id'])
        if not proposal:
            return jsonify({'success': False, 'error': 'Proposal not found'}), 404
        
        # Validation based on defense type
        if defense_type == 'proposal' and proposal.status != 'approved':
            return jsonify({'success': False, 'error': 'Can only schedule proposal defense for approved proposals'}), 400
        
        # Check if defense of this type already scheduled
        existing = ProposalDefense.query.filter_by(
            proposal_id=data['proposal_id'],
            defense_type=defense_type
        ).first()
        if existing:
            return jsonify({'success': False, 'error': f'{defense_type.title()} defense already scheduled'}), 400
        
        # Parse date and time
        try:
            defense_date = datetime.fromisoformat(data['defense_date'].replace('Z', '+00:00'))
            defense_time_obj = datetime.strptime(data['defense_time'], '%H:%M').time()
        except:
            return jsonify({'success': False, 'error': 'Invalid date/time format'}), 400
        
        # CONFLICT CHECKING
        conflicts = []
        
        # Check 1: Room conflict
        room_conflict = ProposalDefense.query.filter_by(
            location=data['location'],
            defense_date=defense_date,
            defense_time=defense_time_obj,
            status='scheduled'
        ).first()
        
        if room_conflict:
            conflicts.append({
                'type': 'room',
                'message': f"Room {data['location']} already booked at this time"
            })
        
        # Check 2: Student group conflict (same group can't have multiple defenses at same time)
        student_conflict = ProposalDefense.query.filter_by(
            proposal_id=data['proposal_id'],
            defense_date=defense_date,
            defense_time=defense_time_obj,
            status='scheduled'
        ).first()
        
        if student_conflict:
            conflicts.append({
                'type': 'student',
                'message': 'This group already has a defense scheduled at this time'
            })
        
        # Check 3: Faculty conflicts (if panel_members provided)
        if 'panel_members' in data and data['panel_members']:
            for member in data['panel_members']:
                faculty_id = member.get('faculty_id')
                if faculty_id:
                    # Check if faculty has another defense at same time
                    faculty_conflict = db.session.query(DefensePanel).join(ProposalDefense).filter(
                        DefensePanel.faculty_id == faculty_id,
                        ProposalDefense.defense_date == defense_date,
                        ProposalDefense.defense_time == defense_time_obj,
                        ProposalDefense.status == 'scheduled'
                    ).first()
                    
                    if faculty_conflict:
                        faculty = Faculty.query.get(faculty_id)
                        faculty_name = f"{faculty.user.first_name} {faculty.user.last_name}" if faculty and faculty.user else f"Faculty {faculty_id}"
                        conflicts.append({
                            'type': 'faculty',
                            'message': f'{faculty_name} has another defense at this time'
                        })
        
        # Return conflicts if any found
        if conflicts:
            return jsonify({
                'success': False,
                'error': 'Scheduling conflicts detected',
                'conflicts': conflicts
            }), 409
        
        # Set weight based on defense type
        weight_map = {
            'proposal': 10.0,
            'srs': 10.0,
            'initial': 10.0,
            'midterm': 15.0,
            'final': 25.0,
            'thesis': 10.0
        }
        
        # Create defense
        defense = ProposalDefense(
            proposal_id=data['proposal_id'],
            defense_type=defense_type,
            defense_date=defense_date,
            defense_time=defense_time_obj,
            location=data['location'],
            duration_minutes=data.get('duration_minutes', 60),
            weight_percentage=weight_map[defense_type],
            scheduled_by=user_id
        )
        
        db.session.add(defense)
        db.session.flush()  # Get defense_id
        
        # For SRS and Thesis defense, automatically assign supervisor as the only evaluator
        if defense_type in ['srs', 'thesis']:
            from models.supervision import Supervision
            supervision = Supervision.query.filter_by(group_id=proposal.group_id, status='active').first()
            
            if supervision:
                # Create panel member record for supervisor
                panel_member = DefensePanel(
                    defense_id=defense.defense_id,
                    faculty_id=supervision.supervisor_id,
                    role='supervisor',
                    invitation_status='accepted'  # Auto-accept for supervisor
                )
                db.session.add(panel_member)
                
                # Notify supervisor
                from models.notification import Notification
                supervisor_faculty = Faculty.query.get(supervision.supervisor_id)
                if supervisor_faculty and supervisor_faculty.user:
                    eval_type = 'SRS Document' if defense_type == 'srs' else 'Final Thesis'
                    notification = Notification(
                        user_id=supervisor_faculty.user_id,
                        notification_type='thesis_evaluation' if defense_type == 'thesis' else 'srs_evaluation',
                        title=f'{eval_type} Evaluation Required',
                        message=f'Please evaluate the {eval_type} for your supervised group. Submission deadline: {defense_date.strftime("%B %d, %Y")}',
                        link_url=f'/supervisor/evaluations',
                        priority='high'
                    )
                    db.session.add(notification)
        
        # Create notifications for students
        from models.notification import Notification
        students = Student.query.filter_by(group_id=proposal.group_id).all()
        
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='defense_scheduled',
                    title=f'{defense_type.title()} Defense Scheduled',
                    message=f'Your {defense_type} defense has been scheduled for {defense_date.strftime("%B %d, %Y")} at {defense_time_obj.strftime("%I:%M %p")} in {data["location"]}',
                    link_url=f'/student/defense',
                    priority='high'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'{defense_type.title()} defense scheduled successfully',
            'defense': defense.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        import traceback
        print("="*80)
        print("ERROR IN SCHEDULE_DEFENSE:")
        print(traceback.format_exc())
        print("="*80)
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>/assign-panel', methods=['POST'])
def assign_defense_panel(defense_id):
    """
    Assign panel members to defense (Coordinator only)
    
    User Flow: Assign 3-5 faculty members as defense panel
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
        
        if not data or 'panel_members' not in data:
            return jsonify({'success': False, 'error': 'Panel members are required'}), 400
        
        panel_members = data['panel_members']  # [{'faculty_id': 1, 'role': 'chair'}, ...]
        
        # Validate defense exists
        defense = ProposalDefense.query.get(defense_id)
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        # SRS and Thesis defense don't need panel assignment (supervisor only)
        if defense.defense_type in ['srs', 'thesis']:
            return jsonify({'success': False, 'error': f'{defense.defense_type.upper()} is evaluated by supervisor only. No panel assignment needed.'}), 400
        
        # Validate panel size (3-5 members)
        if len(panel_members) < 3 or len(panel_members) > 5:
            return jsonify({'success': False, 'error': 'Panel must have 3-5 members'}), 400
        
        # Check if panel already assigned
        existing_panel = DefensePanel.query.filter_by(defense_id=defense_id).all()
        if existing_panel:
            return jsonify({'success': False, 'error': 'Panel already assigned to this defense'}), 400
        
        # Validate all faculty members exist
        assigned_panel = []
        from models.notification import Notification
        
        for member in panel_members:
            faculty = Faculty.query.get(member['faculty_id'])
            if not faculty:
                return jsonify({'success': False, 'error': f'Faculty {member["faculty_id"]} not found'}), 404
            
            # Create panel member
            panel_member = DefensePanel(
                defense_id=defense_id,
                faculty_id=member['faculty_id'],
                role=member.get('role', 'member')
            )
            db.session.add(panel_member)
            assigned_panel.append({
                'faculty_id': faculty.faculty_id,
                'name': f"{faculty.user.first_name} {faculty.user.last_name}",
                'role': member.get('role', 'member')
            })
            
            # Create notification for panel member
            if faculty.user:
                notification = Notification(
                    user_id=faculty.user_id,
                    notification_type='defense_invitation',
                    title='Defense Panel Assignment',
                    message=f'You have been assigned as {member.get("role", "member")} for defense of "{defense.proposal.title}" on {defense.defense_date.strftime("%B %d, %Y")} at {defense.defense_time.strftime("%I:%M %p")}',
                    link_url=f'/panel/defenses',
                    priority='high'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Defense panel assigned successfully',
            'panel': assigned_panel
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/my-defenses', methods=['GET'])
def get_my_defenses():
    """
    Get defenses assigned to current faculty member
    
    User Flow: Faculty member sees their defense assignments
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
        
        # Get defense panel assignments
        panel_assignments = DefensePanel.query.filter_by(faculty_id=faculty.faculty_id).all()
        
        defenses = []
        for assignment in panel_assignments:
            defense = ProposalDefense.query.get(assignment.defense_id)
            if not defense:
                continue
            
            defense_dict = defense.to_dict()
            defense_dict['proposal'] = defense.proposal.to_dict() if defense.proposal else None
            defense_dict['my_role'] = assignment.role
            defense_dict['invitation_status'] = assignment.invitation_status
            defense_dict['panel_member_id'] = assignment.panel_member_id
            
            # Check if this faculty member has evaluated this defense
            existing_evaluation = DefenseEvaluation.query.filter_by(
                defense_id=defense.defense_id,
                evaluator_id=faculty.faculty_id
            ).first()
            defense_dict['has_evaluated'] = existing_evaluation is not None
            
            # Get students
            students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
            defense_dict['students'] = [
                {
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'registration': s.registration_number
                } for s in students if s.user
            ]
            
            defenses.append(defense_dict)
        
        return jsonify({
            'success': True,
            'defenses': defenses,
            'count': len(defenses)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/panel/<int:panel_member_id>/respond', methods=['PUT'])
def respond_to_panel_invitation(panel_member_id):
    """
    Panel member accepts or declines defense invitation
    
    User Flow: Faculty member responds to panel invitation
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
        
        data = request.get_json()
        
        if not data or 'response' not in data:
            return jsonify({'success': False, 'error': 'Response is required'}), 400
        
        response_value = data['response'].lower()
        if response_value not in ['accepted', 'declined']:
            return jsonify({'success': False, 'error': 'Response must be "accepted" or "declined"'}), 400
        
        # Get faculty record
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty record not found'}), 404
        
        # Get panel member record
        panel_member = DefensePanel.query.get(panel_member_id)
        if not panel_member:
            return jsonify({'success': False, 'error': 'Panel member record not found'}), 404
        
        # Verify this faculty member owns this panel assignment
        if panel_member.faculty_id != faculty.faculty_id:
            return jsonify({'success': False, 'error': 'You can only respond to your own invitations'}), 403
        
        # Check if already responded
        if panel_member.invitation_status in ['accepted', 'declined']:
            return jsonify({'success': False, 'error': f'You have already {panel_member.invitation_status} this invitation'}), 400
        
        # Update invitation status
        panel_member.invitation_status = response_value
        panel_member.responded_at = datetime.now()
        
        # Get defense details for notification
        defense = ProposalDefense.query.get(panel_member.defense_id)
        
        # Create notification for coordinator
        from models.notification import Notification
        coordinator = User.query.filter_by(user_id=defense.scheduled_by).first()
        if coordinator:
            notification = Notification(
                user_id=coordinator.user_id,
                notification_type='panel_response',
                title=f'Panel Member {response_value.title()} Invitation',
                message=f'{faculty.user.first_name} {faculty.user.last_name} has {response_value} the panel invitation for defense on {defense.defense_date.strftime("%B %d, %Y")}',
                link_url=f'/coordinator/defenses',
                priority='medium'
            )
            db.session.add(notification)
        
        # Check if all panel members have accepted
        all_panel_members = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
        all_accepted = all([pm.invitation_status == 'accepted' for pm in all_panel_members])
        
        if all_accepted and defense.status == 'scheduled':
            # Notify students that defense is ready
            students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
            for student in students:
                if student.user:
                    notification = Notification(
                        user_id=student.user_id,
                        notification_type='defense_ready',
                        title='Defense Panel Confirmed',
                        message=f'All panel members have accepted. Your {defense.defense_type} defense is confirmed for {defense.defense_date.strftime("%B %d, %Y")} at {defense.defense_time.strftime("%I:%M %p")}',
                        link_url=f'/student/defense',
                        priority='high'
                    )
                    db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Invitation {response_value} successfully',
            'invitation_status': response_value,
            'all_accepted': all_accepted
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>/evaluate', methods=['POST'])
def submit_defense_evaluation(defense_id):
    """
    Submit defense evaluation (Panel member)
    
    User Flow: Panel member evaluates defense presentation
    
    Scoring: Total 100 points
    - Presentation Quality: 0-25
    - Problem Understanding: 0-20
    - Solution Approach: 0-25
    - Technical Knowledge: 0-15
    - Q&A Performance: 0-15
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
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Get faculty record
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty record not found'}), 404
        
        # Verify faculty is on panel
        panel_member = DefensePanel.query.filter_by(
            defense_id=defense_id,
            faculty_id=faculty.faculty_id
        ).first()
        
        if not panel_member:
            return jsonify({'success': False, 'error': 'You are not on this defense panel'}), 403
        
        # Check if already evaluated
        existing = DefenseEvaluation.query.filter_by(
            defense_id=defense_id,
            evaluator_id=faculty.faculty_id
        ).first()
        
        if existing:
            return jsonify({'success': False, 'error': 'You have already evaluated this defense'}), 400
        
        # Validate scores
        presentation_quality = data.get('presentation_quality', 0)
        problem_understanding = data.get('problem_understanding', 0)
        solution_approach = data.get('solution_approach', 0)
        technical_knowledge = data.get('technical_knowledge', 0)
        qa_performance = data.get('qa_performance', 0)
        
        if not (0 <= presentation_quality <= 25):
            return jsonify({'success': False, 'error': 'Presentation quality must be 0-25'}), 400
        if not (0 <= problem_understanding <= 20):
            return jsonify({'success': False, 'error': 'Problem understanding must be 0-20'}), 400
        if not (0 <= solution_approach <= 25):
            return jsonify({'success': False, 'error': 'Solution approach must be 0-25'}), 400
        if not (0 <= technical_knowledge <= 15):
            return jsonify({'success': False, 'error': 'Technical knowledge must be 0-15'}), 400
        if not (0 <= qa_performance <= 15):
            return jsonify({'success': False, 'error': 'Q&A performance must be 0-15'}), 400
        
        # Create evaluation
        evaluation = DefenseEvaluation(
            defense_id=defense_id,
            evaluator_id=faculty.faculty_id,
            presentation_quality=presentation_quality,
            problem_understanding=problem_understanding,
            solution_approach=solution_approach,
            technical_knowledge=technical_knowledge,
            qa_performance=qa_performance,
            comments=data.get('comments', ''),
            recommendation=data.get('recommendation', 'pass')
        )
        
        evaluation.calculate_total()
        db.session.add(evaluation)
        
        # Get defense to check type
        defense = ProposalDefense.query.get(defense_id)
        
        # For SRS and Thesis defense, automatically mark as completed after supervisor evaluation
        if defense and defense.defense_type in ['srs', 'thesis']:
            defense.status = 'completed'
            print(f"DEBUG: Marking {defense.defense_type} defense {defense_id} as completed")
            
            # Notify coordinator that evaluation is complete
            from models.notification import Notification
            coordinator = User.query.filter_by(user_id=defense.scheduled_by).first()
            if coordinator:
                eval_type = 'Thesis' if defense.defense_type == 'thesis' else 'SRS'
                notification = Notification(
                    user_id=coordinator.user_id,
                    notification_type='evaluation_complete',
                    title=f'{eval_type} Evaluation Complete',
                    message=f'Supervisor has completed {eval_type} evaluation. You can now finalize the defense.',
                    link_url=f'/coordinator/defenses',
                    priority='high'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Evaluation submitted successfully',
            'evaluation': evaluation.to_dict(),
            'defense_status': defense.status if defense else None
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>/finalize', methods=['POST'])
def finalize_defense(defense_id):
    """
    Finalize defense with result (Coordinator only)
    
    User Flow: Calculate average score and determine pass/fail
    Also updates final_grades table with the score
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
        
        defense = ProposalDefense.query.get(defense_id)
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        # Get all evaluations
        evaluations = DefenseEvaluation.query.filter_by(defense_id=defense_id).all()
        
        if not evaluations:
            return jsonify({'success': False, 'error': 'No evaluations submitted yet'}), 400
        
        # Check all panel members evaluated
        panel_members = DefensePanel.query.filter_by(defense_id=defense_id).all()
        if len(evaluations) < len(panel_members):
            return jsonify({
                'success': False,
                'error': f'{len(panel_members) - len(evaluations)} evaluations still pending'
            }), 400
        
        # Calculate average score
        scores = [e.total_score for e in evaluations if e.total_score]
        average_score = sum(scores) / len(scores) if scores else 0
        
        # Determine result (pass if >= 60)
        result = 'pass' if average_score >= 60 else 'fail'
        
        # Update defense
        defense.average_score = round(average_score, 2)
        defense.result = result
        defense.status = 'completed'
        
        # Update final_grades table for all students in the group
        from models.grade import FinalGrade
        students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
        
        for student in students:
            # Get or create final_grade record
            final_grade = FinalGrade.query.filter_by(student_id=student.student_id).first()
            if not final_grade:
                final_grade = FinalGrade(student_id=student.student_id)
                db.session.add(final_grade)
            
            # Update the appropriate defense score based on defense_type
            if defense.defense_type == 'proposal':
                final_grade.proposal_defense_score = round(average_score, 2)
            elif defense.defense_type == 'srs':
                final_grade.srs_score = round(average_score, 2)
            elif defense.defense_type == 'initial':
                final_grade.initial_defense_score = round(average_score, 2)
            elif defense.defense_type == 'midterm':
                final_grade.midterm_defense_score = round(average_score, 2)
            elif defense.defense_type == 'final':
                final_grade.final_defense_score = round(average_score, 2)
            elif defense.defense_type == 'thesis':
                final_grade.final_thesis_score = round(average_score, 2)
            
            # Recalculate total if all components present
            if final_grade.is_complete():
                final_grade.calculate_total()
                final_grade.assign_letter_grade()
            
            # Create notification for student
            if student.user:
                notification_msg = f'Your {defense.defense_type} defense result is {result.upper()} with a score of {round(average_score, 2)}/100'
                if result == 'pass':
                    notification_msg += '. This score has been added to your final grade.'
                
                from models.notification import Notification
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='defense_result',
                    title=f'{defense.defense_type.title()} Defense Result: {result.upper()}',
                    message=notification_msg,
                    link_url=f'/student/defense',
                    priority='high'
                )
                db.session.add(notification)
        
        # SPECIAL: If SRS defense, create 4 supervisor evaluations (20% total)
        if defense.defense_type == 'srs':
            from models.supervisor_evaluation import SupervisorEvaluation
            from models.supervision import Supervision
            
            # Get supervisor for this group
            supervision = Supervision.query.filter_by(
                group_id=defense.proposal.group_id,
                status='active'
            ).first()
            
            if supervision:
                # Check if evaluations already exist
                existing = SupervisorEvaluation.query.filter_by(
                    group_id=defense.proposal.group_id
                ).first()
                
                if not existing:
                    # Create 4 evaluations
                    evaluations_config = [
                        {'number': 1, 'due_before': 'initial_defense', 'title': 'Before Initial Defense'},
                        {'number': 2, 'due_before': 'midterm_defense', 'title': 'Before Midterm Defense'},
                        {'number': 3, 'due_before': 'final_defense', 'title': 'Before Final Defense'},
                        {'number': 4, 'due_before': 'thesis', 'title': 'Before Thesis Submission'}
                    ]
                    
                    for config in evaluations_config:
                        eval = SupervisorEvaluation(
                            group_id=defense.proposal.group_id,
                            supervisor_id=supervision.supervisor_id,
                            evaluation_number=config['number'],
                            due_before=config['due_before'],
                            status='pending'
                        )
                        db.session.add(eval)
                    
                    # Notify supervisor
                    supervisor_faculty = Faculty.query.get(supervision.supervisor_id)
                    if supervisor_faculty and supervisor_faculty.user:
                        notification = Notification(
                            user_id=supervisor_faculty.user_id,
                            notification_type='evaluation_assigned',
                            title='Supervisor Evaluations Created',
                            message=f'4 continuous evaluations (5 marks each) have been assigned for your supervised group. Please complete Evaluation #1 before Initial Defense.',
                            link_url=f'/supervisor/evaluations',
                            priority='high'
                        )
                        db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Defense finalized successfully and scores updated in final grades',
            'result': result,
            'average_score': round(average_score, 2),
            'defense_type': defense.defense_type
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>', methods=['GET'])
def get_defense_details(defense_id):
    """
    Get defense details by defense ID
    
    User Flow: Panel member views defense details for evaluation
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
        
        defense = ProposalDefense.query.get(defense_id)
        
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        defense_dict = defense.to_dict()
        
        # Add proposal details
        if defense.proposal:
            defense_dict['title'] = defense.proposal.title
            defense_dict['proposal_id'] = defense.proposal.proposal_id
            
            # Get students
            students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
            defense_dict['students'] = [
                {
                    'student_id': s.student_id,
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'registration': s.registration_number
                } for s in students if s.user
            ]
        
        # Get panel members
        panel_members = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
        defense_dict['panel'] = []
        
        for member in panel_members:
            faculty = Faculty.query.get(member.faculty_id)
            if faculty and faculty.user:
                defense_dict['panel'].append({
                    'panel_member_id': member.panel_member_id,
                    'faculty_id': faculty.faculty_id,
                    'name': f"{faculty.user.first_name} {faculty.user.last_name}",
                    'role': member.role,
                    'invitation_status': member.invitation_status
                })
        
        # Get evaluations
        evaluations = DefenseEvaluation.query.filter_by(defense_id=defense.defense_id).all()
        defense_dict['evaluations'] = [e.to_dict() for e in evaluations]
        
        return jsonify({
            'success': True,
            'defense': defense_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/proposal/<int:proposal_id>', methods=['GET'])
def get_proposal_defense(proposal_id):
    """
    Get defense details for a proposal
    """
    try:
        defense = ProposalDefense.query.filter_by(proposal_id=proposal_id).first()
        
        if not defense:
            return jsonify({'success': False, 'error': 'No defense scheduled for this proposal'}), 404
        
        defense_dict = defense.to_dict()
        
        # Get panel members
        panel_members = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
        defense_dict['panel'] = []
        
        for member in panel_members:
            faculty = Faculty.query.get(member.faculty_id)
            if faculty and faculty.user:
                defense_dict['panel'].append({
                    'faculty_id': faculty.faculty_id,
                    'name': f"{faculty.user.first_name} {faculty.user.last_name}",
                    'role': member.role,
                    'invitation_status': member.invitation_status
                })
        
        # Get evaluations
        evaluations = DefenseEvaluation.query.filter_by(defense_id=defense.defense_id).all()
        defense_dict['evaluations'] = [e.to_dict() for e in evaluations]
        
        return jsonify({
            'success': True,
            'defense': defense_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500



@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_defenses(group_id):
    """
    Get all defenses for a group
    
    User Flow: View all defense sessions (proposal, initial, midterm, final)
    """
    try:
        # Get proposal for this group
        from models.proposal import Proposal
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        
        if not proposal:
            return jsonify({'success': False, 'error': 'No proposal found for this group'}), 404
        
        # Get all defenses
        defenses = ProposalDefense.query.filter_by(proposal_id=proposal.proposal_id).order_by(ProposalDefense.defense_date).all()
        
        defense_list = []
        for defense in defenses:
            defense_dict = defense.to_dict()
            
            # Get panel members with details
            panel_members = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
            defense_dict['panel_count'] = len(panel_members)
            defense_dict['panel_members'] = []
            
            for member in panel_members:
                faculty = Faculty.query.get(member.faculty_id)
                if faculty and faculty.user:
                    defense_dict['panel_members'].append({
                        'panel_member_id': member.panel_member_id,
                        'faculty_id': faculty.faculty_id,
                        'faculty_name': f"{faculty.user.first_name} {faculty.user.last_name}",
                        'role': member.role,
                        'invitation_status': member.invitation_status,
                        'invited_at': member.invited_at.isoformat() if member.invited_at else None,
                        'responded_at': member.responded_at.isoformat() if member.responded_at else None
                    })
            
            # Get evaluations
            evaluations = DefenseEvaluation.query.filter_by(defense_id=defense.defense_id).all()
            defense_dict['evaluations_count'] = len(evaluations)
            defense_dict['evaluations_completed'] = len([e for e in evaluations if e.evaluated_at])
            
            defense_list.append(defense_dict)
        
        return jsonify({
            'success': True,
            'defenses': defense_list,
            'count': len(defenses)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>/evaluations', methods=['GET'])
def get_defense_evaluations(defense_id):
    """
    Get all evaluations for a defense
    
    User Flow: View submitted evaluations
    """
    try:
        defense = ProposalDefense.query.get(defense_id)
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        # Get all evaluations
        evaluations = DefenseEvaluation.query.filter_by(defense_id=defense_id).all()
        
        evaluation_list = []
        for evaluation in evaluations:
            eval_dict = evaluation.to_dict()
            
            # Add evaluator info
            faculty = Faculty.query.get(evaluation.evaluator_id)
            if faculty and faculty.user:
                eval_dict['evaluator_name'] = f"{faculty.user.first_name} {faculty.user.last_name}"
            
            evaluation_list.append(eval_dict)
        
        return jsonify({
            'success': True,
            'evaluations': evaluation_list,
            'count': len(evaluations)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/group/<int:group_id>/summary', methods=['GET'])
def get_defense_summary(group_id):
    """
    Get defense summary with weighted scores
    
    User Flow: Calculate overall defense performance
    Initial (30%) + Midterm (30%) + Final (40%) = Weighted Average
    """
    try:
        # Get proposal for this group
        from models.proposal import Proposal
        proposal = Proposal.query.filter_by(group_id=group_id).first()
        
        if not proposal:
            return jsonify({'success': False, 'error': 'No proposal found for this group'}), 404
        
        # Get all defenses
        defenses = ProposalDefense.query.filter_by(proposal_id=proposal.proposal_id).all()
        
        summary = {
            'proposal_defense': None,
            'initial_defense': None,
            'midterm_defense': None,
            'final_defense': None,
            'weighted_average': None
        }
        
        weighted_sum = 0
        total_weight = 0
        
        for defense in defenses:
            defense_info = {
                'defense_id': defense.defense_id,
                'date': defense.defense_date.isoformat() if defense.defense_date else None,
                'status': defense.status,
                'result': defense.result,
                'score': defense.average_score,
                'weight': defense.weight_percentage
            }
            
            if defense.defense_type == 'proposal':
                summary['proposal_defense'] = defense_info
            elif defense.defense_type == 'initial':
                summary['initial_defense'] = defense_info
                if defense.average_score and defense.weight_percentage:
                    weighted_sum += defense.average_score * (defense.weight_percentage / 100)
                    total_weight += defense.weight_percentage
            elif defense.defense_type == 'midterm':
                summary['midterm_defense'] = defense_info
                if defense.average_score and defense.weight_percentage:
                    weighted_sum += defense.average_score * (defense.weight_percentage / 100)
                    total_weight += defense.weight_percentage
            elif defense.defense_type == 'final':
                summary['final_defense'] = defense_info
                if defense.average_score and defense.weight_percentage:
                    weighted_sum += defense.average_score * (defense.weight_percentage / 100)
                    total_weight += defense.weight_percentage
        
        # Calculate weighted average if all defenses complete
        if total_weight == 100:  # All three defenses (30% + 30% + 40%)
            summary['weighted_average'] = round(weighted_sum, 2)
        
        return jsonify({
            'success': True,
            'summary': summary
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500



@bp.route('/<int:defense_id>/submit-presentation', methods=['POST'])
def submit_presentation(defense_id):
    """
    Student submits presentation file for defense
    
    User Flow: After all panel members accept, students upload presentation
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
        
        # Get defense
        defense = ProposalDefense.query.get(defense_id)
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        # Verify student is part of this group
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student record not found'}), 404
        
        if defense.proposal.group_id != student.group_id:
            return jsonify({'success': False, 'error': 'You are not part of this defense group'}), 403
        
        # Check if all panel members have accepted
        panel_members = DefensePanel.query.filter_by(defense_id=defense_id).all()
        all_accepted = all([pm.invitation_status == 'accepted' for pm in panel_members])
        
        if not all_accepted:
            return jsonify({'success': False, 'error': 'Cannot submit presentation until all panel members accept'}), 400
        
        # Check if presentation already submitted
        if defense.presentation_file_id:
            return jsonify({'success': False, 'error': 'Presentation already submitted'}), 400
        
        # Get document_id from request
        data = request.get_json()
        if not data or 'document_id' not in data:
            return jsonify({'success': False, 'error': 'document_id is required'}), 400
        
        # Verify document exists and belongs to this group
        from models.document import Document
        document = Document.query.get(data['document_id'])
        if not document:
            return jsonify({'success': False, 'error': 'Document not found'}), 404
        
        if document.group_id != student.group_id:
            return jsonify({'success': False, 'error': 'Document does not belong to your group'}), 403
        
        if document.document_type != 'presentation':
            return jsonify({'success': False, 'error': 'Document must be of type "presentation"'}), 400
        
        # Update defense with presentation
        defense.presentation_file_id = data['document_id']
        defense.presentation_submitted_at = datetime.now()
        
        # Notify coordinator
        from models.notification import Notification
        coordinator = User.query.filter_by(user_id=defense.scheduled_by).first()
        if coordinator:
            notification = Notification(
                user_id=coordinator.user_id,
                notification_type='presentation_submitted',
                title='Defense Presentation Submitted',
                message=f'Group has submitted their presentation for {defense.defense_type} defense on {defense.defense_date.strftime("%B %d, %Y")}',
                link_url=f'/coordinator/defenses',
                priority='high'
            )
            db.session.add(notification)
        
        # Notify panel members
        for panel_member in panel_members:
            if panel_member.faculty.user:
                notification = Notification(
                    user_id=panel_member.faculty.user_id,
                    notification_type='presentation_submitted',
                    title='Defense Presentation Submitted',
                    message=f'Students have submitted their presentation for {defense.defense_type} defense on {defense.defense_date.strftime("%B %d, %Y")}',
                    link_url=f'/panel/defenses',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Presentation submitted successfully',
            'defense': defense.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>/mark-completed', methods=['PUT'])
def mark_defense_completed(defense_id):
    """
    Coordinator marks defense as completed
    
    User Flow: After presentation is submitted and defense takes place, 
    coordinator marks it as completed to enable evaluations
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
        
        # Get defense
        defense = ProposalDefense.query.get(defense_id)
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        # Check if defense is scheduled
        if defense.status != 'scheduled':
            return jsonify({'success': False, 'error': f'Defense is already {defense.status}'}), 400
        
        # Check if presentation submitted
        if not defense.presentation_file_id:
            return jsonify({'success': False, 'error': 'Presentation must be submitted before marking as completed'}), 400
        
        # Check if all panel members accepted
        panel_members = DefensePanel.query.filter_by(defense_id=defense_id).all()
        all_accepted = all([pm.invitation_status == 'accepted' for pm in panel_members])
        
        if not all_accepted:
            return jsonify({'success': False, 'error': 'All panel members must accept before marking as completed'}), 400
        
        # Mark as completed
        defense.status = 'completed'
        defense.updated_at = datetime.now()
        
        # Notify panel members to submit evaluations
        from models.notification import Notification
        for panel_member in panel_members:
            if panel_member.faculty.user:
                notification = Notification(
                    user_id=panel_member.faculty.user_id,
                    notification_type='evaluation_required',
                    title='Defense Evaluation Required',
                    message=f'Please submit your evaluation for {defense.defense_type} defense that took place on {defense.defense_date.strftime("%B %d, %Y")}',
                    link_url=f'/panel/evaluate/{defense_id}',
                    priority='high'
                )
                db.session.add(notification)
        
        # Notify students
        students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='defense_completed',
                    title='Defense Completed',
                    message=f'Your {defense.defense_type} defense has been completed. Results will be available once all evaluations are submitted.',
                    link_url=f'/student/defense',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Defense marked as completed successfully',
            'defense': defense.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500

@bp.route('/<int:defense_id>/details', methods=['GET'])
def get_defense_details_with_evaluations(defense_id):
    """
    Get comprehensive defense details including all evaluations and panel member scores
    
    User Flow: Coordinator views complete defense information with panel scores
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
            
            if user_role not in ['coordinator', 'admin', 'panel', 'supervisor']:
                return jsonify({'success': False, 'error': 'Access denied'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        defense = ProposalDefense.query.get(defense_id)
        
        if not defense:
            return jsonify({'success': False, 'error': 'Defense not found'}), 404
        
        defense_dict = defense.to_dict()
        
        # Add basic proposal details
        if defense.proposal:
            defense_dict['title'] = defense.proposal.title
            defense_dict['proposal_id'] = defense.proposal.proposal_id
            defense_dict['group_id'] = defense.proposal.group_id
            
            # Get students in the group
            try:
                students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
                defense_dict['students'] = []
                
                for student in students:
                    if student.user:
                        defense_dict['students'].append({
                            'student_id': student.student_id,
                            'name': f"{student.user.first_name} {student.user.last_name}",
                            'registration_number': student.registration_number,
                            'email': student.user.email
                        })
            except Exception as e:
                print(f"Error getting students: {e}")
                defense_dict['students'] = []
        
        # Get panel members from defense_panels table
        try:
            panel_members = DefensePanel.query.filter_by(defense_id=defense_id).all()
            defense_dict['panel_members'] = []
            
            for panel_member in panel_members:
                try:
                    faculty = Faculty.query.get(panel_member.faculty_id)
                    if faculty and faculty.user:
                        panel_data = {
                            'faculty_id': faculty.faculty_id,
                            'name': f"{faculty.user.first_name} {faculty.user.last_name}",
                            'designation': faculty.designation,
                            'role': panel_member.role.title() if panel_member.role else 'Panel Member',
                            'invitation_status': panel_member.invitation_status
                        }
                        defense_dict['panel_members'].append(panel_data)
                except Exception as e:
                    print(f"Error processing panel member {panel_member.panel_member_id}: {e}")
                    continue
                    
        except Exception as e:
            print(f"Error getting panel members: {e}")
            defense_dict['panel_members'] = []
        
        # Get evaluations with panel member details
        try:
            evaluations = DefenseEvaluation.query.filter_by(defense_id=defense_id).all()
            defense_dict['evaluations'] = []
            
            for evaluation in evaluations:
                try:
                    faculty = Faculty.query.get(evaluation.evaluator_id)
                    if faculty and faculty.user:
                        eval_data = {
                            'faculty_id': faculty.faculty_id,
                            'evaluator_name': f"{faculty.user.first_name} {faculty.user.last_name}",
                            'designation': faculty.designation,
                            'role': 'Panel Member'  # Default role
                        }
                        
                        if evaluation.evaluated_at:
                            # Add evaluation scores
                            eval_data.update({
                                'technical_quality': evaluation.technical_quality,
                                'presentation_quality': evaluation.presentation_quality,
                                'qa_handling': evaluation.qa_handling,
                                'innovation': evaluation.innovation,
                                'total_score': evaluation.total_score,
                                'comments': evaluation.comments,
                                'submitted_at': evaluation.evaluated_at.isoformat()
                            })
                        else:
                            # Evaluation not submitted yet
                            eval_data.update({
                                'technical_quality': None,
                                'presentation_quality': None,
                                'qa_handling': None,
                                'innovation': None,
                                'total_score': None,
                                'comments': None,
                                'submitted_at': None
                            })
                        
                        defense_dict['evaluations'].append(eval_data)
                except Exception as e:
                    print(f"Error processing evaluation {evaluation.evaluation_id}: {e}")
                    continue
                    
        except Exception as e:
            print(f"Error getting evaluations: {e}")
            defense_dict['evaluations'] = []
        
        return jsonify({
            'success': True,
            'defense': defense_dict
        }), 200
    
    except Exception as e:
        print(f"Defense details error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'success': False, 'error': str(e)}), 500