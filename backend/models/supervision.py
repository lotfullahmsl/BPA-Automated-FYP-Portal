"""
Supervision models for FYP Management System
Phase 3: Supervisor Assignment & Progress Monitoring

Tables:
- supervisions: Supervisor assignments
- milestones: Project milestones
- progress_reports: Student progress updates
- meetings: Supervisor-student meetings
"""
from models.user import db
from datetime import datetime
from sqlalchemy.dialects.mysql import JSON


class Supervision(db.Model):
    """
    Supervision model - Links supervisor to student group
    
    User Flow: Dr. Amna assigned as supervisor to Ahmed's group
    """
    __tablename__ = 'supervisions'
    
    supervision_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, nullable=False, unique=True)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=False)
    assigned_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(50), default='active')  # active, completed, terminated
    
    # Relationships
    supervisor = db.relationship('Faculty', backref='supervisions')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'supervision_id': self.supervision_id,
            'group_id': self.group_id,
            'supervisor_id': self.supervisor_id,
            'assigned_date': self.assigned_date.isoformat() if self.assigned_date else None,
            'status': self.status
        }


class Milestone(db.Model):
    """
    Milestone model - Project milestones and deliverables
    
    User Flow: Requirements, Design, Implementation, Testing milestones
    """
    __tablename__ = 'milestones'
    
    milestone_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    deadline = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.String(50), default='pending')  # pending, in_progress, completed, overdue
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime)
    approved_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    approved_at = db.Column(db.DateTime)
    deliverables = db.Column(db.Text)  # Description of expected deliverables
    submission_notes = db.Column(db.Text)  # Student submission notes
    supervisor_feedback = db.Column(db.Text)  # Supervisor feedback
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'milestone_id': self.milestone_id,
            'group_id': self.group_id,
            'title': self.title,
            'description': self.description,
            'deadline': self.deadline.isoformat() if self.deadline else None,
            'status': self.status,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'approved_by': self.approved_by,
            'approved_at': self.approved_at.isoformat() if self.approved_at else None,
            'deliverables': self.deliverables,
            'submission_notes': self.submission_notes,
            'supervisor_feedback': self.supervisor_feedback
        }
    
    def check_overdue(self):
        """Check if milestone is overdue"""
        if self.status not in ['completed'] and self.deadline < datetime.utcnow():
            self.status = 'overdue'
            return True
        return False


class ProgressReport(db.Model):
    """
    Progress Report model - Student progress updates
    
    User Flow: Ahmed submits weekly progress report
    """
    __tablename__ = 'progress_reports'
    
    report_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, nullable=False)
    submitted_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    submission_date = db.Column(db.DateTime, default=datetime.utcnow)
    report_period_start = db.Column(db.Date)
    report_period_end = db.Column(db.Date)
    
    # Report content
    work_completed = db.Column(db.Text, nullable=False)
    challenges_faced = db.Column(db.Text)
    next_steps = db.Column(db.Text)
    hours_spent = db.Column(db.Float)  # Hours worked
    
    # Supervisor feedback
    supervisor_feedback = db.Column(db.Text)
    supervisor_rating = db.Column(db.Integer)  # 1-5 stars
    feedback_date = db.Column(db.DateTime)
    reviewed_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'report_id': self.report_id,
            'group_id': self.group_id,
            'submitted_by': self.submitted_by,
            'submission_date': self.submission_date.isoformat() if self.submission_date else None,
            'report_period_start': self.report_period_start.isoformat() if self.report_period_start else None,
            'report_period_end': self.report_period_end.isoformat() if self.report_period_end else None,
            'work_completed': self.work_completed,
            'challenges_faced': self.challenges_faced,
            'next_steps': self.next_steps,
            'hours_spent': self.hours_spent,
            'supervisor_feedback': self.supervisor_feedback,
            'supervisor_rating': self.supervisor_rating,
            'feedback_date': self.feedback_date.isoformat() if self.feedback_date else None,
            'reviewed_by': self.reviewed_by
        }


class Meeting(db.Model):
    """
    Meeting model - Supervisor-student meetings
    
    User Flow: Weekly meeting with Dr. Amna
    """
    __tablename__ = 'meetings'
    
    meeting_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, nullable=False)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=False)
    meeting_date = db.Column(db.DateTime, nullable=False)
    duration_minutes = db.Column(db.Integer)  # Meeting duration
    location = db.Column(db.String(200))  # Physical location or online link
    agenda = db.Column(db.Text)
    status = db.Column(db.String(50), default='scheduled')  # scheduled, completed, cancelled
    
    # Meeting notes
    discussion_points = db.Column(db.Text)
    action_items = db.Column(db.Text)
    next_meeting_date = db.Column(db.DateTime)
    
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, onupdate=datetime.utcnow)
    
    # Relationships
    supervisor = db.relationship('Faculty', backref='meetings')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'meeting_id': self.meeting_id,
            'group_id': self.group_id,
            'supervisor_id': self.supervisor_id,
            'meeting_date': self.meeting_date.isoformat() if self.meeting_date else None,
            'duration_minutes': self.duration_minutes,
            'location': self.location,
            'agenda': self.agenda,
            'status': self.status,
            'discussion_points': self.discussion_points,
            'action_items': self.action_items,
            'next_meeting_date': self.next_meeting_date.isoformat() if self.next_meeting_date else None,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
