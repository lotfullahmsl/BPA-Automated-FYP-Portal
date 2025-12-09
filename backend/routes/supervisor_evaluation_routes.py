"""
Supervisor Continuous Evaluation Routes
20% of final grade = 4 evaluations × 5 marks each
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db, Faculty, User
from models.supervisor_evaluation import SupervisorEvaluation
from models.group import Group
from models.supervision import Supervision
from datetime import datetime

bp = Blueprint('supervisor_evaluations', __name__)


@bp.route('/group/<int:group_id>', methods=['GET'])
def get_group_evaluations(group_id):
    """
    Get all 4 supervisor evaluations for a group
    
    User Flow: Supervisor sees evaluation progress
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
        
        # Get evaluations
        evaluations = SupervisorEvaluation.query.filter_by(group_id=group_id).order_by(
            SupervisorEvaluation.evaluation_number
        ).all()
        
        eval_list = [e.to_dict() for e in evaluations]
        
        # Calculate total marks (out of 20)
        completed = [e for e in evaluations if e.status == 'submitted']
        total_marks = sum([e.total_marks for e in completed if e.total_marks])
        
        return jsonify({
            'success': True,
            'evaluations': eval_list,
            'completed_count': len(completed),
            'total_count': len(evaluations),
            'total_marks': round(total_marks, 2),
            'max_marks': 20.0,
            'is_complete': len(completed) == 4
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/my-evaluations', methods=['GET'])
def get_my_evaluations():
    """
    Get all pending evaluations for current supervisor
    
    User Flow: Supervisor sees all groups they need to evaluate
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
            
            if user_role != 'supervisor':
                return jsonify({'success': False, 'error': 'Access denied. Supervisors only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        # Get faculty record
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty record not found'}), 404
        
        # Get all evaluations for this supervisor
        evaluations = SupervisorEvaluation.query.filter_by(
            supervisor_id=faculty.faculty_id
        ).order_by(
            SupervisorEvaluation.group_id,
            SupervisorEvaluation.evaluation_number
        ).all()
        
        # Group by group_id
        groups_data = {}
        for eval in evaluations:
            if eval.group_id not in groups_data:
                group = Group.query.get(eval.group_id)
                groups_data[eval.group_id] = {
                    'group_id': eval.group_id,
                    'group_name': group.group_name if group else f'Group {eval.group_id}',
                    'evaluations': [],
                    'completed': 0,
                    'pending': 0
                }
            
            groups_data[eval.group_id]['evaluations'].append(eval.to_dict())
            if eval.status == 'submitted':
                groups_data[eval.group_id]['completed'] += 1
            else:
                groups_data[eval.group_id]['pending'] += 1
        
        return jsonify({
            'success': True,
            'groups': list(groups_data.values()),
            'total_groups': len(groups_data)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/<int:evaluation_id>/submit', methods=['POST'])
def submit_evaluation(evaluation_id):
    """
    Submit supervisor evaluation (5 marks)
    
    User Flow: Supervisor evaluates group progress
    
    Criteria:
    - Progress Quality: 0-1.5 marks
    - Documentation: 0-1 mark
    - Communication: 0-1 mark
    - Technical Skills: 0-1 mark
    - Commitment: 0-0.5 marks
    Total: 5 marks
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
            
            if user_role != 'supervisor':
                return jsonify({'success': False, 'error': 'Access denied. Supervisors only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Get faculty record
        faculty = Faculty.query.filter_by(user_id=user_id).first()
        if not faculty:
            return jsonify({'success': False, 'error': 'Faculty record not found'}), 404
        
        # Get evaluation
        evaluation = SupervisorEvaluation.query.get(evaluation_id)
        if not evaluation:
            return jsonify({'success': False, 'error': 'Evaluation not found'}), 404
        
        # Verify supervisor owns this evaluation
        if evaluation.supervisor_id != faculty.faculty_id:
            return jsonify({'success': False, 'error': 'You can only submit your own evaluations'}), 403
        
        # Check if already submitted
        if evaluation.status == 'submitted':
            return jsonify({'success': False, 'error': 'Evaluation already submitted'}), 400
        
        # Validate scores - convert to float
        try:
            progress_quality = float(data.get('progress_quality', 0))
            documentation = float(data.get('documentation', 0))
            communication = float(data.get('communication', 0))
            technical_skills = float(data.get('technical_skills', 0))
            commitment = float(data.get('commitment', 0))
        except (ValueError, TypeError):
            return jsonify({'success': False, 'error': 'Invalid score values. Must be numbers.'}), 400
        
        if not (0 <= progress_quality <= 1.5):
            return jsonify({'success': False, 'error': 'Progress quality must be 0-1.5'}), 400
        if not (0 <= documentation <= 1):
            return jsonify({'success': False, 'error': 'Documentation must be 0-1'}), 400
        if not (0 <= communication <= 1):
            return jsonify({'success': False, 'error': 'Communication must be 0-1'}), 400
        if not (0 <= technical_skills <= 1):
            return jsonify({'success': False, 'error': 'Technical skills must be 0-1'}), 400
        if not (0 <= commitment <= 0.5):
            return jsonify({'success': False, 'error': 'Commitment must be 0-0.5'}), 400
        
        # Update evaluation
        evaluation.progress_quality = progress_quality
        evaluation.documentation = documentation
        evaluation.communication = communication
        evaluation.technical_skills = technical_skills
        evaluation.commitment = commitment
        evaluation.comments = data.get('comments', '')
        evaluation.status = 'submitted'
        evaluation.submitted_at = datetime.utcnow()
        
        evaluation.calculate_total()
        
        # Check if all 4 evaluations complete
        all_evals = SupervisorEvaluation.query.filter_by(group_id=evaluation.group_id).all()
        all_complete = all([e.status == 'submitted' for e in all_evals])
        
        if all_complete:
            # Update final_grades with supervisor evaluation score (20%)
            from models.grade import FinalGrade
            from models.user import Student
            
            students = Student.query.filter_by(group_id=evaluation.group_id).all()
            total_supervisor_marks = sum([e.total_marks for e in all_evals if e.total_marks])
            
            for student in students:
                final_grade = FinalGrade.query.filter_by(student_id=student.student_id).first()
                if not final_grade:
                    final_grade = FinalGrade(student_id=student.student_id)
                    db.session.add(final_grade)
                
                # Store as percentage (out of 100)
                final_grade.supervisor_evaluation_score = round((total_supervisor_marks / 20) * 100, 2)
                
                # Recalculate total if complete
                if final_grade.is_complete():
                    final_grade.calculate_total()
                    final_grade.assign_letter_grade()
        
        # Notify students
        from models.notification import Notification
        from models.user import Student
        students = Student.query.filter_by(group_id=evaluation.group_id).all()
        
        for student in students:
            if student.user:
                notification = Notification(
                    user_id=student.user_id,
                    notification_type='evaluation_submitted',
                    title=f'Supervisor Evaluation #{evaluation.evaluation_number} Submitted',
                    message=f'Your supervisor has submitted evaluation #{evaluation.evaluation_number}. Score: {evaluation.total_marks}/5',
                    link_url=f'/student/progress',
                    priority='medium'
                )
                db.session.add(notification)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Evaluation submitted successfully',
            'evaluation': evaluation.to_dict(),
            'all_complete': all_complete
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
