"""
Progress Report routes for FYP Management System
Phase 3: Progress Monitoring

User Flow: Students submit progress reports, supervisors provide feedback
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import decode_token
from models.user import db
from models.supervision import ProgressReport
from datetime import datetime, date

bp = Blueprint('progress', __name__)


@bp.route('/reports', methods=['POST'])
def submit_progress_report():
    """
    Submit progress report (Student)
    
    User Flow: Ahmed submits weekly progress report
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
        
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Validate required fields
        required_fields = ['group_id', 'work_completed']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'{field} is required'}), 400
        
        # Parse dates
        period_start = None
        period_end = None
        
        if 'report_period_start' in data:
            try:
                period_start = datetime.fromisoformat(data['report_period_start']).date()
            except:
                pass
        
        if 'report_period_end' in data:
            try:
                period_end = datetime.fromisoformat(data['report_period_end']).date()
            except:
                pass
        
        # Create progress report
        report = ProgressReport(
            group_id=data['group_id'],
            submitted_by=user_id,
            report_period_start=period_start,
            report_period_end=period_end,
            work_completed=data['work_completed'],
            challenges_faced=data.get('challenges_faced', ''),
            next_steps=data.get('next_steps', ''),
            hours_spent=data.get('hours_spent', 0)
        )
        
        db.session.add(report)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Progress report submitted successfully',
            'report': report.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/reports/group/<int:group_id>', methods=['GET'])
def get_group_reports(group_id):
    """
    Get all progress reports for a group
    
    User Flow: Dr. Amna reviews all progress reports
    """
    try:
        reports = ProgressReport.query.filter_by(group_id=group_id).order_by(ProgressReport.submission_date.desc()).all()
        
        report_list = []
        for report in reports:
            report_dict = report.to_dict()
            
            # Get submitter info
            from models.user import User
            submitter = User.query.get(report.submitted_by)
            if submitter:
                report_dict['submitted_by_name'] = f"{submitter.first_name} {submitter.last_name}"
            
            report_list.append(report_dict)
        
        return jsonify({
            'success': True,
            'reports': report_list,
            'count': len(reports)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/reports/<int:report_id>', methods=['GET'])
def get_report(report_id):
    """
    Get specific progress report
    """
    try:
        report = ProgressReport.query.get(report_id)
        
        if not report:
            return jsonify({'success': False, 'error': 'Report not found'}), 404
        
        return jsonify({
            'success': True,
            'report': report.to_dict()
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/reports/<int:report_id>/feedback', methods=['POST'])
def provide_feedback(report_id):
    """
    Provide feedback on progress report (Supervisor)
    
    User Flow: Dr. Amna provides feedback and rating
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
                return jsonify({'success': False, 'error': 'Access denied. Supervisors only.'}), 403
        except Exception as e:
            return jsonify({'success': False, 'error': f'Invalid token: {str(e)}'}), 401
        
        report = ProgressReport.query.get(report_id)
        if not report:
            return jsonify({'success': False, 'error': 'Report not found'}), 404
        
        data = request.get_json()
        
        # Validate rating
        if 'rating' in data:
            rating = data['rating']
            if not isinstance(rating, int) or rating < 1 or rating > 5:
                return jsonify({'success': False, 'error': 'Rating must be between 1 and 5'}), 400
            report.supervisor_rating = rating
        
        report.supervisor_feedback = data.get('feedback', '')
        report.reviewed_by = user_id
        report.feedback_date = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Feedback provided successfully',
            'report': report.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@bp.route('/dashboard/group/<int:group_id>', methods=['GET'])
def get_progress_dashboard(group_id):
    """
    Get overall progress dashboard for a group
    
    User Flow: View project health and progress
    """
    try:
        from models.supervision import Milestone
        
        # Get milestones
        milestones = Milestone.query.filter_by(group_id=group_id).all()
        total_milestones = len(milestones)
        completed_milestones = len([m for m in milestones if m.status == 'completed'])
        overdue_milestones = len([m for m in milestones if m.status == 'overdue'])
        
        # Get progress reports
        reports = ProgressReport.query.filter_by(group_id=group_id).all()
        total_reports = len(reports)
        
        # Calculate average rating
        ratings = [r.supervisor_rating for r in reports if r.supervisor_rating]
        avg_rating = round(sum(ratings) / len(ratings), 2) if ratings else None
        
        # Calculate total hours
        total_hours = sum([r.hours_spent for r in reports if r.hours_spent])
        
        # Progress percentage
        progress_percentage = round((completed_milestones / total_milestones * 100), 2) if total_milestones > 0 else 0
        
        # Project health
        health = 'good'
        if overdue_milestones > 0:
            health = 'at_risk'
        if avg_rating and avg_rating < 3:
            health = 'needs_attention'
        
        return jsonify({
            'success': True,
            'dashboard': {
                'milestones': {
                    'total': total_milestones,
                    'completed': completed_milestones,
                    'overdue': overdue_milestones,
                    'progress_percentage': progress_percentage
                },
                'reports': {
                    'total': total_reports,
                    'average_rating': avg_rating,
                    'total_hours': total_hours
                },
                'health': health
            }
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500



@bp.route('/reports/supervisor/<int:supervisor_id>', methods=['GET'])
def get_supervisor_reports(supervisor_id):
    """
    Get all progress reports for a supervisor's groups
    
    User Flow: Dr. Amna sees all progress reports from her supervised groups
    """
    try:
        from models.supervision import Supervision
        from models.proposal import Proposal
        from models.user import Student, User
        
        # Get all groups supervised by this supervisor
        supervisions = Supervision.query.filter_by(supervisor_id=supervisor_id).all()
        group_ids = [s.group_id for s in supervisions]
        
        # Get all progress reports for these groups
        reports = ProgressReport.query.filter(ProgressReport.group_id.in_(group_ids)).order_by(ProgressReport.submission_date.desc()).all()
        
        report_list = []
        for report in reports:
            report_dict = report.to_dict()
            
            # Get project title
            proposal = Proposal.query.filter_by(group_id=report.group_id).first()
            if proposal:
                report_dict['project_title'] = proposal.title
            
            # Get submitter info
            submitter = User.query.get(report.submitted_by)
            if submitter:
                report_dict['submitted_by_name'] = f"{submitter.first_name} {submitter.last_name}"
            
            # Get students
            students = Student.query.filter_by(group_id=report.group_id).all()
            report_dict['students'] = [
                {
                    'name': f"{s.user.first_name} {s.user.last_name}",
                    'email': s.user.email
                } for s in students if s.user
            ]
            
            report_list.append(report_dict)
        
        return jsonify({
            'success': True,
            'reports': report_list,
            'count': len(reports)
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
