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
