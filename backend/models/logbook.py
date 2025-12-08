"""
Logbook models for FYP Management System
Phase 4 - Flow 4: Logbook Verification

Tables:
- logbook_entries: Student logbook entries for supervisor verification
"""
from models.user import db
from datetime import datetime


class LogbookEntry(db.Model):
    """
    LogbookEntry model - Student logbook entries
    
    User Flow: Student creates logbook entry after meeting
    Supervisor reviews and verifies the entry
    """
    __tablename__ = 'logbook_entries'
    
    entry_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, nullable=False)
    meeting_id = db.Column(db.Integer, db.ForeignKey('meetings.meeting_id'), nullable=True)
    entry_date = db.Column(db.Date, nullable=False)
    
    # Entry content
    discussion_summary = db.Column(db.Text, nullable=False)  # Min 50 characters
    tasks_completed = db.Column(db.Text, nullable=False)  # Min 20 characters
    next_steps = db.Column(db.Text, nullable=False)  # Min 20 characters
    hours_worked = db.Column(db.Integer, nullable=False)  # 1-40 hours
    
    # Verification
    status = db.Column(db.String(50), default='pending')  # pending, verified, revision_requested, rejected
    supervisor_feedback = db.Column(db.Text, nullable=True)
    supervisor_signature = db.Column(db.String(255), nullable=True)
    rating = db.Column(db.Integer, nullable=True)  # 1-5 stars
    verified_at = db.Column(db.DateTime, nullable=True)
    verified_by = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=True)
    
    # Metadata
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'entry_id': self.entry_id,
            'group_id': self.group_id,
            'meeting_id': self.meeting_id,
            'entry_date': self.entry_date.isoformat() if self.entry_date else None,
            'discussion_summary': self.discussion_summary,
            'tasks_completed': self.tasks_completed,
            'next_steps': self.next_steps,
            'hours_worked': self.hours_worked,
            'status': self.status,
            'supervisor_feedback': self.supervisor_feedback,
            'supervisor_signature': self.supervisor_signature,
            'rating': self.rating,
            'verified_at': self.verified_at.isoformat() if self.verified_at else None,
            'verified_by': self.verified_by,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
