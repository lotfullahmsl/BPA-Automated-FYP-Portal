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
        valid_types = ['proposal', 'initial', 'midterm', 'final']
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
            'proposal': None,  # Not used in final grade
            'initial': 30.0,
            'midterm': 30.0,
            'final': 40.0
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
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Evaluation submitted successfully',
            'evaluation': evaluation.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:defense_id>/finalize', methods=['POST'])
def finalize_defense(defense_id):
    """
    Finalize defense with result (Coordinator only)
    
    User Flow: Calculate average score and determine pass/fail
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
        
        # Create notifications for students
        from models.notification import Notification
        students = Student.query.filter_by(group_id=defense.proposal.group_id).all()
        
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='defense_result',
                    title=f'Defense Result: {result.upper()}',
                    message=f'Your {defense.defense_type} defense result is {result.upper()} with an average score of {round(average_score, 2)}/100',
                    link_url=f'/student/defense',
                    priority='high'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Defense finalized successfully',
            'result': result,
            'average_score': round(average_score, 2)
        }), 200
    
    except Exception as e:
        db.session.rollback()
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
            
            # Get panel members
            panel_members = DefensePanel.query.filter_by(defense_id=defense.defense_id).all()
            defense_dict['panel_count'] = len(panel_members)
            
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
