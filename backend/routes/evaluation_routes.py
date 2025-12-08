"""
Evaluation routes for FYP Management System
Phase 2: Panel Member Evaluations

User Flow: Dr. Ayesha, Dr. Bilal, Dr. Fatima evaluate proposals
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.proposal import db, Proposal, ProposalEvaluation
from models.user import Faculty, Student
from models.document import Document
from models.notification import Notification
from datetime import datetime

bp = Blueprint('evaluations', __name__)


@bp.route('/my-assignments', methods=['GET'])
def get_my_assignments():
    """
    Get proposals assigned to current faculty member for evaluation
    
    User Flow: Dr. Ayesha sees proposals assigned to her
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
            
            print(f"[EVALUATION] User ID: {user_id}, Role: {user_role}")
            
            # Allow supervisor, panel_member, and faculty roles
            if user_role not in ['supervisor', 'panel_member', 'faculty']:
                return jsonify({
                    'success': False, 
                    'error': f'Access denied. Faculty only. Your role: {user_role}'
                }), 403
        except Exception as e:
            print(f"[EVALUATION] Token decode error: {str(e)}")
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get faculty record
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty record not found'}), 404
        
        print(f"[EVALUATION] Faculty ID: {faculty.faculty_id}")
        
        # Get proposals from supervised groups
        from models.group import Group
        supervised_groups = Group.query.filter_by(supervisor_id=faculty.faculty_id).all()
        supervised_group_ids = [g.group_id for g in supervised_groups]
        
        print(f"[EVALUATION] Supervised groups: {supervised_group_ids}")
        
        # Get proposals from supervised groups
        supervised_proposals = Proposal.query.filter(Proposal.group_id.in_(supervised_group_ids)).all() if supervised_group_ids else []
        
        print(f"[EVALUATION] Found {len(supervised_proposals)} proposals from supervised groups")
        
        assignments = []
        
        # Add proposals from supervised groups
        for proposal in supervised_proposals:
            # Check if evaluation record exists, create if not
            evaluation = ProposalEvaluation.query.filter_by(
                proposal_id=proposal.proposal_id,
                evaluator_id=faculty.faculty_id
            ).first()
            
            if not evaluation:
                # Create evaluation record for supervisor
                evaluation = ProposalEvaluation(
                    proposal_id=proposal.proposal_id,
                    evaluator_id=faculty.faculty_id
                )
                db.session.add(evaluation)
                db.session.flush()
                print(f"[EVALUATION] Created evaluation record {evaluation.evaluation_id} for proposal {proposal.proposal_id}")
            
            # Get group members
            students = Student.query.filter_by(group_id=proposal.group_id).all()
            
            # Get document
            document = Document.query.filter_by(
                group_id=proposal.group_id,
                document_type='proposal'
            ).first()
            
            assignment = {
                'evaluation_id': evaluation.evaluation_id,
                'proposal': proposal.to_dict(),
                'students': [
                    {
                        'name': f"{s.user.first_name} {s.user.last_name}",
                        'registration': s.registration_number
                    } for s in students if s.user
                ],
                'document': {
                    'document_id': document.document_id,
                    'file_name': document.file_name
                } if document else None,
                'evaluation_status': {
                    'completed': evaluation.evaluated_at is not None,
                    'score': evaluation.total_score,
                    'evaluated_at': evaluation.evaluated_at.isoformat() if evaluation.evaluated_at else None
                }
            }
            
            assignments.append(assignment)
        
        # Commit any new evaluation records
        db.session.commit()
        
        return jsonify({
            'success': True,
            'assignments': assignments,
            'count': len(assignments)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:evaluation_id>/submit', methods=['POST'])
def submit_evaluation(evaluation_id):
    """
    Submit evaluation scores for a proposal
    
    User Flow: Dr. Ayesha submits score of 88
    
    Scoring Criteria (Total: 100 points):
    - Problem Clarity: 0-20 points
    - Objectives Clarity: 0-15 points
    - Methodology Soundness: 0-25 points
    - Innovation/Feasibility: 0-20 points
    - Literature Review: 0-10 points
    - Presentation Quality: 0-10 points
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
            
            print(f"[EVALUATION SUBMIT] User ID: {user_id}, Role: {user_role}")
            
            # Allow supervisor, panel_member, and faculty roles
            if user_role not in ['supervisor', 'panel_member', 'faculty']:
                return jsonify({
                    'success': False, 
                    'error': f'Access denied. Faculty only. Your role: {user_role}'
                }), 403
        except Exception as e:
            print(f"[EVALUATION SUBMIT] Token decode error: {str(e)}")
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Get evaluation
        evaluation = ProposalEvaluation.query.get(evaluation_id)
        if not evaluation:
            return jsonify({'success': False, 'error': 'Evaluation not found'}), 404
        
        # Verify faculty owns this evaluation
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty or evaluation.evaluator_id != faculty.faculty_id:
            return jsonify({'success': False, 'error': 'Access denied. Not your evaluation.'}), 403
        
        # ALLOW RE-EVALUATION: Remove the check that prevents updating scores
        # Supervisors/coordinators can update their evaluation multiple times
        
        # Validate scores
        problem_clarity = data.get('problem_clarity', 0)
        objectives_clarity = data.get('objectives_clarity', 0)
        methodology_soundness = data.get('methodology_soundness', 0)
        innovation_feasibility = data.get('innovation_feasibility', 0)
        literature_review = data.get('literature_review', 0)
        presentation_quality = data.get('presentation_quality', 0)
        
        # Validate score ranges
        if not (0 <= problem_clarity <= 20):
            return jsonify({'success': False, 'error': 'Problem clarity must be 0-20'}), 400
        if not (0 <= objectives_clarity <= 15):
            return jsonify({'success': False, 'error': 'Objectives clarity must be 0-15'}), 400
        if not (0 <= methodology_soundness <= 25):
            return jsonify({'success': False, 'error': 'Methodology soundness must be 0-25'}), 400
        if not (0 <= innovation_feasibility <= 20):
            return jsonify({'success': False, 'error': 'Innovation/feasibility must be 0-20'}), 400
        if not (0 <= literature_review <= 10):
            return jsonify({'success': False, 'error': 'Literature review must be 0-10'}), 400
        if not (0 <= presentation_quality <= 10):
            return jsonify({'success': False, 'error': 'Presentation quality must be 0-10'}), 400
        
        # Calculate total score
        total_score = (
            problem_clarity +
            objectives_clarity +
            methodology_soundness +
            innovation_feasibility +
            literature_review +
            presentation_quality
        )
        
        # Update evaluation (note: model columns have _score suffix)
        evaluation.problem_clarity_score = problem_clarity
        evaluation.objectives_clarity_score = objectives_clarity
        evaluation.methodology_soundness_score = methodology_soundness
        evaluation.innovation_feasibility_score = innovation_feasibility
        evaluation.literature_review_score = literature_review
        evaluation.presentation_quality_score = presentation_quality
        evaluation.total_score = total_score
        evaluation.comments = data.get('comments', '')
        evaluation.recommendation = data.get('recommendation', 'approve')
        evaluation.evaluated_at = datetime.utcnow()
        
        # AUTO-APPROVE PROPOSAL LOGIC
        # Check if all evaluations are complete
        proposal = Proposal.query.get(evaluation.proposal_id)
        all_evaluations = ProposalEvaluation.query.filter_by(proposal_id=evaluation.proposal_id).all()
        
        # Check if all evaluations are submitted
        all_complete = all(e.evaluated_at is not None for e in all_evaluations)
        
        if all_complete and len(all_evaluations) > 0:
            # Calculate average score
            scores = [e.total_score for e in all_evaluations if e.total_score]
            average_score = sum(scores) / len(scores) if scores else 0
            
            # Check recommendations
            approve_count = sum(1 for e in all_evaluations if e.recommendation == 'approve')
            reject_count = sum(1 for e in all_evaluations if e.recommendation == 'reject')
            
            print(f"[AUTO-APPROVE] Proposal {proposal.proposal_id}: Avg Score={average_score}, Approve={approve_count}, Reject={reject_count}")
            
            # Auto-approve if:
            # 1. Average score >= 60 (passing grade)
            # 2. Majority recommend approval
            if average_score >= 60 and approve_count > reject_count:
                proposal.status = 'approved'
                proposal.approval_date = datetime.utcnow()
                proposal.approved_by = faculty.user_id  # Fixed: Use user_id not faculty_id
                print(f"[AUTO-APPROVE] ✅ Proposal {proposal.proposal_id} APPROVED (Score: {average_score})")
                
                # Create notification for students
                students = Student.query.filter_by(group_id=proposal.group_id).all()
                for student in students:
                    if student.user:
                        notification = Notification(
                            user_id=student.user_id,
                            notification_type='proposal_approved',
                            title='Proposal Approved!',
                            message=f'Your proposal "{proposal.title}" has been approved with an average score of {average_score:.1f}/100. You can now proceed to defense scheduling.',
                            link_url='/student/proposal/status',
                            priority='high'
                        )
                        db.session.add(notification)
            elif average_score < 60 or reject_count >= approve_count:
                proposal.status = 'rejected'
                proposal.rejection_reason = f'Average score: {average_score:.1f}/100. Does not meet minimum requirement of 60/100.'
                print(f"[AUTO-APPROVE] ❌ Proposal {proposal.proposal_id} REJECTED (Score: {average_score})")
                
                # Create notification for students
                students = Student.query.filter_by(group_id=proposal.group_id).all()
                for student in students:
                    if student.user:
                        notification = Notification(
                            user_id=student.user_id,
                            notification_type='proposal_rejected',
                            title='Proposal Needs Revision',
                            message=f'Your proposal "{proposal.title}" requires revision. Average score: {average_score:.1f}/100. Please review feedback and resubmit.',
                            link_url='/student/proposal/status',
                            priority='high'
                        )
                        db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Evaluation submitted successfully',
            'evaluation': evaluation.to_dict(),
            'proposal_status': proposal.status if all_complete else 'under_review'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:evaluation_id>', methods=['GET'])
def get_evaluation(evaluation_id):
    """
    Get evaluation details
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
        
        evaluation = ProposalEvaluation.query.get(evaluation_id)
        if not evaluation:
            return jsonify({'success': False, 'error': 'Evaluation not found'}), 404
        
        return jsonify({
            'success': True,
            'evaluation': evaluation.to_dict()
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/proposal/<int:proposal_id>', methods=['GET'])
def get_proposal_evaluations(proposal_id):
    """
    Get all evaluations for a proposal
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
        
        evaluations = ProposalEvaluation.query.filter_by(proposal_id=proposal_id).all()
        
        evaluation_list = []
        for evaluation in evaluations:
            eval_dict = evaluation.to_dict()
            
            # Get evaluator info
            faculty = Faculty.query.get(evaluation.evaluator_id)
            if faculty and faculty.user:
                eval_dict['evaluator'] = {
                    'name': f"{faculty.user.first_name} {faculty.user.last_name}",
                    'designation': faculty.designation
                }
            
            evaluation_list.append(eval_dict)
        
        # Calculate average score if all evaluations complete
        average_score = None
        if evaluations and all(e.evaluated_at for e in evaluations):
            scores = [e.total_score for e in evaluations if e.total_score]
            if scores:
                average_score = round(sum(scores) / len(scores), 2)
        
        return jsonify({
            'success': True,
            'evaluations': evaluation_list,
            'count': len(evaluations),
            'average_score': average_score
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
