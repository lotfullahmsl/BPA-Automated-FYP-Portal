"""
Grade routes for FYP Management System
Phase 9: Final Grading & Completion

Endpoints for calculating, viewing, and finalizing student grades
"""
from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import decode_token
from models.user import db, Student, User
from models.grade import FinalGrade
from models.proposal import Proposal, ProposalEvaluation
from models.defense import ProposalDefense, DefenseEvaluation
from models.supervision import ProgressReport
from datetime import datetime
import io
import csv

bp = Blueprint('grades', __name__)


def get_component_scores(student_id):
    """Get all grade component scores for a student"""
    student = Student.query.get(student_id)
    if not student or not student.group_id:
        return None
    
    group_id = student.group_id
    
    # Get proposal
    proposal = Proposal.query.filter_by(group_id=group_id).first()
    if not proposal:
        return None
    
    scores = {}
    
    # 1. Proposal Defense Score (10%)
    proposal_defense = ProposalDefense.query.filter_by(
        proposal_id=proposal.proposal_id,
        defense_type='proposal'
    ).first()
    scores['proposal_defense'] = proposal_defense.average_score if proposal_defense else None
    
    # 2. SRS Score (10%) - Use proposal evaluation average as proxy
    srs_evals = ProposalEvaluation.query.filter_by(proposal_id=proposal.proposal_id).all()
    if srs_evals:
        scores['srs'] = round(sum(e.total_score for e in srs_evals) / len(srs_evals), 2)
    else:
        scores['srs'] = None
    
    # 3. Supervisor Evaluation (20%) - Use average of progress report ratings
    progress_reports = ProgressReport.query.filter_by(group_id=group_id).all()
    if progress_reports:
        ratings = [pr.supervisor_rating for pr in progress_reports if pr.supervisor_rating]
        if ratings:
            # Convert 1-5 rating to 0-100 score
            avg_rating = sum(ratings) / len(ratings)
            scores['supervisor_evaluation'] = round((avg_rating / 5) * 100, 2)
        else:
            scores['supervisor_evaluation'] = None
    else:
        scores['supervisor_evaluation'] = None
    
    # 4. Initial Defense (10%)
    initial_defense = ProposalDefense.query.filter_by(
        proposal_id=proposal.proposal_id,
        defense_type='initial'
    ).first()
    scores['initial_defense'] = initial_defense.average_score if initial_defense else None
    
    # 5. Midterm Defense (15%)
    midterm_defense = ProposalDefense.query.filter_by(
        proposal_id=proposal.proposal_id,
        defense_type='midterm'
    ).first()
    scores['midterm_defense'] = midterm_defense.average_score if midterm_defense else None
    
    # 6. Final Defense (25%)
    final_defense = ProposalDefense.query.filter_by(
        proposal_id=proposal.proposal_id,
        defense_type='final'
    ).first()
    scores['final_defense'] = final_defense.average_score if final_defense else None
    
    # 7. Final Thesis (10%) - Use final defense score as proxy for now
    scores['final_thesis'] = final_defense.average_score if final_defense else None
    
    return scores


@bp.route('/calculate', methods=['POST'])
def calculate_grade():
    """
    Calculate final grade for a student
    
    User Flow: Coordinator calculates final grade from all components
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
        
        if not data or 'student_id' not in data:
            return jsonify({'success': False, 'error': 'student_id is required'}), 400
        
        student_id = data['student_id']
        
        # Get student
        student = Student.query.get(student_id)
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        # Get component scores
        scores = get_component_scores(student_id)
        if not scores:
            return jsonify({'success': False, 'error': 'Unable to retrieve grade components'}), 400
        
        # Check if all components exist
        missing = [k for k, v in scores.items() if v is None]
        if missing:
            return jsonify({
                'success': False,
                'error': f'Missing grade components: {", ".join(missing)}'
            }), 400
        
        # Create or update final grade
        grade = FinalGrade.query.filter_by(student_id=student_id).first()
        if not grade:
            grade = FinalGrade(student_id=student_id)
        
        # Set component scores
        grade.proposal_defense_score = scores['proposal_defense']
        grade.srs_score = scores['srs']
        grade.supervisor_evaluation_score = scores['supervisor_evaluation']
        grade.initial_defense_score = scores['initial_defense']
        grade.midterm_defense_score = scores['midterm_defense']
        grade.final_defense_score = scores['final_defense']
        grade.final_thesis_score = scores['final_thesis']
        
        # Calculate total and assign letter grade
        grade.calculate_total()
        grade.assign_letter_grade()
        
        db.session.add(grade)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Grade calculated successfully',
            'grade': grade.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/student/<int:student_id>', methods=['GET'])
def get_student_grade(student_id):
    """
    Get final grade for a student
    
    User Flow: View student's final grade and components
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
        
        # Get student
        student = Student.query.get(student_id)
        if not student:
            return jsonify({'success': False, 'error': 'Student not found'}), 404
        
        # Get grade
        grade = FinalGrade.query.filter_by(student_id=student_id).first()
        
        if not grade:
            return jsonify({
                'success': False,
                'error': 'Grade not calculated yet'
            }), 404
        
        grade_dict = grade.to_dict()
        
        # Add student info
        grade_dict['student'] = {
            'name': f"{student.user.first_name} {student.user.last_name}",
            'registration_number': student.registration_number,
            'program': student.program
        }
        
        return jsonify({
            'success': True,
            'grade': grade_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/all', methods=['GET'])
def get_all_grades():
    """
    Get all student grades
    
    User Flow: Coordinator views all grades for compilation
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
        
        # Get all grades
        grades = FinalGrade.query.all()
        
        grade_list = []
        for grade in grades:
            student = Student.query.get(grade.student_id)
            if not student:
                continue
            
            grade_dict = grade.to_dict()
            grade_dict['student_name'] = f"{student.user.first_name} {student.user.last_name}"
            grade_dict['registration_number'] = student.registration_number
            grade_dict['is_complete'] = grade.is_complete()
            
            grade_list.append(grade_dict)
        
        # Calculate statistics
        total = len(grade_list)
        completed = sum(1 for g in grade_list if g['is_complete'])
        finalized = sum(1 for g in grade_list if g['is_finalized'])
        
        # Grade distribution
        grade_dist = {}
        for g in grade_list:
            if g['letter_grade']:
                grade_dist[g['letter_grade']] = grade_dist.get(g['letter_grade'], 0) + 1
        
        # Average score
        scores = [g['total_score'] for g in grade_list if g['total_score'] is not None]
        avg_score = round(sum(scores) / len(scores), 2) if scores else 0
        
        return jsonify({
            'success': True,
            'grades': grade_list,
            'count': total,
            'statistics': {
                'total_students': total,
                'completed': completed,
                'finalized': finalized,
                'incomplete': total - completed,
                'average_score': avg_score,
                'grade_distribution': grade_dist
            }
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/finalize', methods=['POST'])
def finalize_grades():
    """
    Finalize all grades (lock for changes)
    
    User Flow: Coordinator finalizes all grades at end of semester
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
        
        # Get all grades
        grades = FinalGrade.query.filter_by(is_finalized=False).all()
        
        if not grades:
            return jsonify({'success': False, 'error': 'No grades to finalize'}), 400
        
        finalized_count = 0
        passed_count = 0
        failed_count = 0
        
        for grade in grades:
            # Check if complete
            if not grade.is_complete():
                continue
            
            # Finalize
            grade.is_finalized = True
            grade.finalized_at = datetime.utcnow()
            grade.finalized_by = user_id
            
            finalized_count += 1
            
            if grade.letter_grade != 'F':
                passed_count += 1
            else:
                failed_count += 1
            
            # Update student status
            student = Student.query.get(grade.student_id)
            if student:
                student.registration_status = 'completed'
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Grades finalized for {finalized_count} students',
            'statistics': {
                'total_finalized': finalized_count,
                'passed': passed_count,
                'failed': failed_count
            }
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/student/<int:student_id>/update', methods=['PUT'])
def update_grade_component(student_id):
    """
    Manually update a grade component
    
    User Flow: Coordinator adjusts grade component if needed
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
        
        if not data or 'component' not in data or 'score' not in data:
            return jsonify({'success': False, 'error': 'component and score are required'}), 400
        
        component = data['component']
        score = data['score']
        
        # Validate component
        valid_components = [
            'proposal_defense_score', 'srs_score', 'supervisor_evaluation_score',
            'initial_defense_score', 'midterm_defense_score', 'final_defense_score',
            'final_thesis_score'
        ]
        
        if component not in valid_components:
            return jsonify({'success': False, 'error': f'Invalid component. Must be one of: {", ".join(valid_components)}'}), 400
        
        # Validate score
        if not (0 <= score <= 100):
            return jsonify({'success': False, 'error': 'Score must be between 0 and 100'}), 400
        
        # Get grade
        grade = FinalGrade.query.filter_by(student_id=student_id).first()
        if not grade:
            return jsonify({'success': False, 'error': 'Grade not found'}), 404
        
        # Check if finalized
        if grade.is_finalized:
            return jsonify({'success': False, 'error': 'Cannot update finalized grade'}), 400
        
        # Update component
        setattr(grade, component, score)
        
        # Recalculate total and letter grade
        grade.calculate_total()
        grade.assign_letter_grade()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Grade component updated successfully',
            'grade': grade.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500



@bp.route('/export/csv', methods=['GET'])
def export_grades_csv():
    """
    Export all grades to CSV
    
    User Flow: Coordinator downloads all grades as CSV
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
        
        # Get all grades
        grades = FinalGrade.query.all()
        
        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow([
            'Registration Number', 'Student Name', 'Program',
            'Proposal Defense (10%)', 'SRS (10%)', 'Supervisor Evaluation (20%)',
            'Initial Defense (10%)', 'Midterm Defense (15%)', 'Final Defense (25%)',
            'Final Thesis (10%)', 'Total Score', 'Letter Grade', 'Status'
        ])
        
        # Write data
        for grade in grades:
            student = Student.query.get(grade.student_id)
            if not student:
                continue
            
            writer.writerow([
                student.registration_number,
                f"{student.user.first_name} {student.user.last_name}",
                student.program,
                grade.proposal_defense_score or '',
                grade.srs_score or '',
                grade.supervisor_evaluation_score or '',
                grade.initial_defense_score or '',
                grade.midterm_defense_score or '',
                grade.final_defense_score or '',
                grade.final_thesis_score or '',
                grade.total_score or '',
                grade.letter_grade or '',
                'Finalized' if grade.is_finalized else 'Pending'
            ])
        
        # Prepare file for download
        output.seek(0)
        return send_file(
            io.BytesIO(output.getvalue().encode('utf-8')),
            mimetype='text/csv',
            as_attachment=True,
            download_name=f'fyp_grades_{datetime.now().strftime("%Y%m%d")}.csv'
        )
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/analytics', methods=['GET'])
def get_grade_analytics():
    """
    Get grade analytics and statistics
    
    User Flow: Coordinator views grade analytics dashboard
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
        
        # Get all grades
        grades = FinalGrade.query.all()
        
        if not grades:
            return jsonify({
                'success': True,
                'analytics': {
                    'total_students': 0,
                    'completed': 0,
                    'finalized': 0,
                    'average_score': 0,
                    'pass_rate': 0,
                    'grade_distribution': {},
                    'component_averages': {}
                }
            }), 200
        
        total = len(grades)
        completed = sum(1 for g in grades if g.is_complete())
        finalized = sum(1 for g in grades if g.is_finalized)
        
        # Grade distribution
        grade_dist = {'A': 0, 'B+': 0, 'B': 0, 'C+': 0, 'C': 0, 'F': 0}
        for g in grades:
            if g.letter_grade:
                grade_dist[g.letter_grade] = grade_dist.get(g.letter_grade, 0) + 1
        
        # Average scores
        total_scores = [g.total_score for g in grades if g.total_score is not None]
        avg_total = round(sum(total_scores) / len(total_scores), 2) if total_scores else 0
        
        # Component averages
        component_averages = {}
        components = [
            ('proposal_defense_score', 'Proposal Defense'),
            ('srs_score', 'SRS'),
            ('supervisor_evaluation_score', 'Supervisor Evaluation'),
            ('initial_defense_score', 'Initial Defense'),
            ('midterm_defense_score', 'Midterm Defense'),
            ('final_defense_score', 'Final Defense'),
            ('final_thesis_score', 'Final Thesis')
        ]
        
        for field, label in components:
            scores = [getattr(g, field) for g in grades if getattr(g, field) is not None]
            component_averages[label] = round(sum(scores) / len(scores), 2) if scores else 0
        
        # Pass rate
        passed = sum(1 for g in grades if g.letter_grade and g.letter_grade != 'F')
        pass_rate = round((passed / total) * 100, 2) if total > 0 else 0
        
        # Top performers
        top_performers = []
        sorted_grades = sorted(
            [g for g in grades if g.total_score is not None],
            key=lambda x: x.total_score,
            reverse=True
        )[:5]
        
        for grade in sorted_grades:
            student = Student.query.get(grade.student_id)
            if student:
                top_performers.append({
                    'name': f"{student.user.first_name} {student.user.last_name}",
                    'registration_number': student.registration_number,
                    'total_score': grade.total_score,
                    'letter_grade': grade.letter_grade
                })
        
        return jsonify({
            'success': True,
            'analytics': {
                'total_students': total,
                'completed': completed,
                'finalized': finalized,
                'incomplete': total - completed,
                'average_score': avg_total,
                'pass_rate': pass_rate,
                'grade_distribution': grade_dist,
                'component_averages': component_averages,
                'top_performers': top_performers
            }
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/my-grade', methods=['GET'])
def get_my_grade():
    """
    Get current user's grade (Student only)
    
    User Flow: Student views their own final grade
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
        
        # Get student
        student = Student.query.filter_by(user_id=user_id).first()
        if not student:
            return jsonify({'success': False, 'error': 'Student record not found'}), 404
        
        # Get grade
        grade = FinalGrade.query.filter_by(student_id=student.student_id).first()
        
        if not grade:
            return jsonify({
                'success': False,
                'error': 'Grade not available yet'
            }), 404
        
        grade_dict = grade.to_dict()
        
        # Add student info
        grade_dict['student'] = {
            'name': f"{student.user.first_name} {student.user.last_name}",
            'registration_number': student.registration_number,
            'program': student.program
        }
        
        # Add proposal info
        if student.group_id:
            proposal = Proposal.query.filter_by(group_id=student.group_id).first()
            if proposal:
                grade_dict['project'] = {
                    'title': proposal.title,
                    'domain': proposal.domain
                }
        
        return jsonify({
            'success': True,
            'grade': grade_dict
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
