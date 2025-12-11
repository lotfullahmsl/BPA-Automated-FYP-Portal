"""
Coordinator routes for FYP Management System
Phase 2: Panel Assignment & Evaluation

User Flow: Dr. Tamim assigns panel and approves proposals
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.proposal import db, Proposal, ProposalEvaluation
from models.user import Faculty, Student, User
from models.document import Document
from services.email_service import send_panel_assignment_email, send_proposal_result_email
from datetime import datetime

bp = Blueprint('coordinator', __name__)


@bp.route('/dashboard', methods=['GET'])
def get_coordinator_dashboard():
    """
    Get comprehensive dashboard data for coordinator
    Phase 10: Dynamic Dashboards
    
    Returns:
    - Total students, groups, proposals
    - Proposal status breakdown
    - Defense statistics
    - Supervisor workload
    - Recent activities
    """
    try:
        from flask_jwt_extended import jwt_required, get_jwt_identity
        from models.group import Group
        from models.supervision import Supervision
        from models.defense import ProposalDefense
        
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
        
        # Get all proposals (FYP-related data only)
        proposals = Proposal.query.all()
        
        # Proposal statistics
        total_proposals = len(proposals)
        submitted_proposals = len([p for p in proposals if p.status == 'submitted'])
        under_review_proposals = len([p for p in proposals if p.status == 'under_review'])
        approved_proposals = len([p for p in proposals if p.status == 'approved'])
        rejected_proposals = len([p for p in proposals if p.status == 'rejected'])
        
        # Get only groups that have submitted proposals (active FYP groups)
        proposal_group_ids = set([p.group_id for p in proposals])
        active_groups = Group.query.filter(Group.group_id.in_(proposal_group_ids)).all() if proposal_group_ids else []
        total_groups = len(active_groups)
        
        # Get only students who are in active FYP groups
        fyp_students = Student.query.filter(Student.group_id.in_(proposal_group_ids)).all() if proposal_group_ids else []
        total_students = len(fyp_students)
        
        # Get supervisions for active groups only
        active_supervisions = Supervision.query.filter(Supervision.group_id.in_(proposal_group_ids)).all() if proposal_group_ids else []
        active_supervisor_ids = set([s.supervisor_id for s in active_supervisions])
        active_supervisors = len(active_supervisor_ids)
        
        # Calculate average groups per supervisor (only for active supervisions)
        avg_groups_per_supervisor = round(len(active_supervisions) / active_supervisors, 1) if active_supervisors > 0 else 0
        
        # Get defenses only for proposals that exist (FYP-related defenses)
        fyp_defenses = ProposalDefense.query.filter(ProposalDefense.proposal_id.in_([p.proposal_id for p in proposals])).all() if proposals else []
        total_defenses = len(fyp_defenses)
        scheduled_defenses = len([d for d in fyp_defenses if d.status == 'scheduled'])
        completed_defenses = len([d for d in fyp_defenses if d.status == 'completed'])
        
        # Get total faculty count for reference
        all_faculty = Faculty.query.all()
        total_supervisors = len(all_faculty)
        
        # Recent activities from proposals (last 5)
        recent_proposals = sorted(proposals, key=lambda p: p.submission_date or datetime.min, reverse=True)[:5]
        recent_activities = []
        
        for p in recent_proposals:
            if p.status == 'submitted':
                message = f"New proposal submitted by Group {p.group_id}"
                activity_type = 'info'
            elif p.status == 'approved':
                message = f"Proposal approved for Group {p.group_id}"
                activity_type = 'success'
            elif p.status == 'under_review':
                message = f"Panel assigned to Group {p.group_id}"
                activity_type = 'info'
            elif p.status == 'rejected':
                message = f"Proposal rejected for Group {p.group_id}"
                activity_type = 'warning'
            else:
                continue
            
            recent_activities.append({
                'message': message,
                'date': p.submission_date.isoformat() if p.submission_date else None,
                'type': activity_type
            })
        
        # Data validation and consistency checks
        # Ensure logical relationships between statistics
        if total_proposals > total_groups:
            total_proposals = total_groups  # Can't have more proposals than groups
        
        if total_students > total_groups * 3:  # Max 3 students per group
            # This shouldn't happen with proper data, but just in case
            pass
        
        dashboard_data = {
            'stats': {
                'total_students': total_students,
                'total_groups': total_groups,
                'total_proposals': total_proposals,
                'submitted_proposals': submitted_proposals,
                'under_review_proposals': under_review_proposals,
                'approved_proposals': approved_proposals,
                'rejected_proposals': rejected_proposals,
                'total_defenses': total_defenses,
                'scheduled_defenses': scheduled_defenses,
                'completed_defenses': completed_defenses,
                'total_supervisors': total_supervisors,
                'active_supervisors': active_supervisors,
                'avg_groups_per_supervisor': avg_groups_per_supervisor
            },
            'recent_activities': recent_activities,
            'data_relationships': {
                'groups_with_proposals': f"{total_proposals}/{total_groups}",
                'students_per_group_avg': round(total_students / total_groups, 1) if total_groups > 0 else 0,
                'defenses_per_proposal_avg': round(total_defenses / total_proposals, 1) if total_proposals > 0 else 0
            }
        }
        
        return jsonify({
            'success': True,
            'dashboard': dashboard_data
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/proposals', methods=['GET'])
def get_all_proposals():
    """
    Get all proposals for coordinator dashboard
    
    User Flow: Dr. Tamim sees all submitted proposals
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
        
        status_filter = request.args.get('status')
        
        query = Proposal.query
        if status_filter:
            query = query.filter_by(status=status_filter)
        
        proposals = query.order_by(Proposal.submission_date.desc()).all()
        
        # Get additional info for each proposal
        proposal_list = []
        for proposal in proposals:
            proposal_dict = proposal.to_dict()
            
            # Get group members
            students = Student.query.filter_by(group_id=proposal.group_id).all()
            proposal_dict['students'] = [
                {
                    'student_id': s.student_id,
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'email': s.user.email,
                    'registration': s.registration_number
                } for s in students if s.user
            ]
            
            # Get document info
            document = Document.query.filter_by(
                group_id=proposal.group_id,
                document_type='proposal'
            ).first()
            if document:
                proposal_dict['document'] = {
                    'document_id': document.document_id,
                    'file_name': document.file_name,
                    'file_size': document.file_size,
                    'upload_date': document.upload_date.isoformat() if document.upload_date else None
                }
                
                # Get plagiarism report
                if document.plagiarism_report:
                    proposal_dict['plagiarism'] = document.plagiarism_report.to_dict()
            
            # Get evaluation status
            evaluations = ProposalEvaluation.query.filter_by(proposal_id=proposal.proposal_id).all()
            proposal_dict['evaluation_status'] = {
                'total_evaluators': len(evaluations),
                'completed_evaluations': len([e for e in evaluations if e.evaluated_at]),
                'average_score': None
            }
            
            if evaluations and all(e.evaluated_at for e in evaluations):
                scores = [e.total_score for e in evaluations if e.total_score]
                if scores:
                    proposal_dict['evaluation_status']['average_score'] = round(sum(scores) / len(scores), 2)
            
            proposal_list.append(proposal_dict)
        
        return jsonify({
            'success': True,
            'proposals': proposal_list,
            'count': len(proposals)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/proposals/<int:proposal_id>/assign-panel', methods=['POST'])
def assign_panel(proposal_id):
    """
    Assign panel members to evaluate proposal
    
    User Flow: Dr. Tamim assigns Dr. Ayesha, Dr. Bilal, Dr. Fatima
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
        
        if not data or 'evaluator_ids' not in data:
            return jsonify({'success': False, 'error': 'Evaluator IDs are required'}), 400
        
        evaluator_ids = data['evaluator_ids']
        
        # Validate proposal exists and is submitted
        proposal = Proposal.query.get(proposal_id)
        if not proposal:
            return jsonify({'success': False, 'error': 'Proposal not found'}), 404
        
        if proposal.status != 'submitted':
            return jsonify({'success': False, 'error': f'Cannot assign panel to proposal with status: {proposal.status}'}), 400
        
        # Validate evaluator count (2-3 evaluators)
        if len(evaluator_ids) < 2 or len(evaluator_ids) > 3:
            return jsonify({'success': False, 'error': 'Must assign 2-3 evaluators'}), 400
        
        # Validate all evaluators exist and are faculty
        evaluators = []
        for evaluator_id in evaluator_ids:
            faculty = Faculty.query.get(evaluator_id)
            if not faculty:
                return jsonify({'success': False, 'error': f'Faculty member {evaluator_id} not found'}), 404
            evaluators.append(faculty)
        
        # Check if panel already assigned
        existing_evaluations = ProposalEvaluation.query.filter_by(proposal_id=proposal_id).all()
        if existing_evaluations:
            return jsonify({'success': False, 'error': 'Panel already assigned to this proposal'}), 400
        
        # Create evaluation records
        for faculty in evaluators:
            evaluation = ProposalEvaluation(
                proposal_id=proposal_id,
                evaluator_id=faculty.faculty_id
            )
            db.session.add(evaluation)
        
        # Update proposal status
        proposal.status = 'under_review'
        
        db.session.commit()
        
        # Send email notifications to panel members
        for faculty in evaluators:
            send_panel_assignment_email(
                faculty.user.email,
                faculty.user.first_name,
                proposal.title,
                proposal.group_id,
                proposal_id
            )
        
        return jsonify({
            'success': True,
            'message': 'Panel assigned successfully',
            'evaluators': [
                {
                    'faculty_id': f.faculty_id,
                    'name': f"{f.user.first_name} {f.user.last_name}",
                    'designation': f.designation
                } for f in evaluators
            ]
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/proposals/<int:proposal_id>/approve', methods=['POST'])
def approve_proposal(proposal_id):
    """
    Approve proposal after evaluation
    
    User Flow: Dr. Tamim approves proposal with average score 87.67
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
        
        # Get proposal
        proposal = Proposal.query.get(proposal_id)
        if not proposal:
            return jsonify({'success': False, 'error': 'Proposal not found'}), 404
        
        if proposal.status != 'under_review':
            return jsonify({'success': False, 'error': f'Cannot approve proposal with status: {proposal.status}'}), 400
        
        # Check if all evaluations are complete
        evaluations = ProposalEvaluation.query.filter_by(proposal_id=proposal_id).all()
        if not evaluations:
            return jsonify({'success': False, 'error': 'No evaluations found'}), 400
        
        incomplete_evaluations = [e for e in evaluations if not e.evaluated_at]
        if incomplete_evaluations:
            return jsonify({
                'success': False,
                'error': f'{len(incomplete_evaluations)} evaluations still pending'
            }), 400
        
        # Calculate average score
        scores = [e.total_score for e in evaluations if e.total_score]
        if not scores:
            return jsonify({'success': False, 'error': 'No scores available'}), 400
        
        average_score = sum(scores) / len(scores)
        
        # Check pass criteria (>= 60)
        if average_score < 60:
            return jsonify({
                'success': False,
                'error': f'Average score {average_score:.2f} is below passing threshold (60)'
            }), 400
        
        # Check plagiarism score
        document = Document.query.filter_by(
            group_id=proposal.group_id,
            document_type='proposal'
        ).first()
        
        if document and document.plagiarism_report:
            plagiarism_score = float(document.plagiarism_report.similarity_score or 0)
            if plagiarism_score > 25:
                return jsonify({
                    'success': False,
                    'error': f'Plagiarism score {plagiarism_score}% exceeds threshold (25%)'
                }), 400
        
        # Approve proposal
        proposal.status = 'approved'
        proposal.approval_date = datetime.utcnow()
        proposal.approved_by = user_id
        
        db.session.commit()
        
        # Send notification to students
        students = Student.query.filter_by(group_id=proposal.group_id).all()
        student_emails = [s.user.email for s in students if s.user]
        
        send_proposal_result_email(
            student_emails,
            proposal.title,
            'approved',
            average_score,
            'Congratulations! Your proposal has been approved.'
        )
        
        return jsonify({
            'success': True,
            'message': 'Proposal approved successfully',
            'average_score': round(average_score, 2)
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/proposals/<int:proposal_id>/reject', methods=['POST'])
def reject_proposal(proposal_id):
    """
    Reject proposal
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
        rejection_reason = data.get('rejection_reason', '') if data else ''
        
        # Get proposal
        proposal = Proposal.query.get(proposal_id)
        if not proposal:
            return jsonify({'success': False, 'error': 'Proposal not found'}), 404
        
        # Reject proposal
        proposal.status = 'rejected'
        proposal.rejection_reason = rejection_reason
        
        db.session.commit()
        
        # Send notification to students
        students = Student.query.filter_by(group_id=proposal.group_id).all()
        student_emails = [s.user.email for s in students if s.user]
        
        send_proposal_result_email(
            student_emails,
            proposal.title,
            'rejected',
            None,
            rejection_reason or 'Your proposal has been rejected. Please review the feedback and consider resubmitting.'
        )
        
        return jsonify({
            'success': True,
            'message': 'Proposal rejected'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/faculty', methods=['GET'])
def get_available_faculty():
    """
    Get list of faculty members for panel assignment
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
        
        faculty_members = Faculty.query.join(User).filter(User.is_active == True).all()
        
        faculty_list = [
            {
                'faculty_id': f.faculty_id,
                'name': f"{f.user.first_name} {f.user.last_name}",
                'designation': f.designation,
                'department': f.department,
                'expertise_areas': f.expertise_areas
            } for f in faculty_members if f.user
        ]
        
        return jsonify({
            'success': True,
            'faculty': faculty_list,
            'count': len(faculty_list)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
