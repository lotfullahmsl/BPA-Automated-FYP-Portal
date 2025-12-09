"""
Supervisor Continuous Evaluation Model
20% of final grade = 4 evaluations × 5 marks each

Evaluation Schedule:
1. Before Initial Defense (5 marks)
2. Before Midterm Defense (5 marks)
3. Before Final Defense (5 marks)
4. Before Thesis Submission (5 marks)
"""
from models.user import db
from datetime import datetime


class SupervisorEvaluation(db.Model):
    """
    Supervisor Continuous Evaluation - 20% of final grade
    
    4 evaluations throughout the project lifecycle
    Each evaluation worth 5 marks (total 20 marks)
    """
    __tablename__ = 'supervisor_evaluations'
    
    evaluation_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, db.ForeignKey('student_groups.group_id'), nullable=False)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=False)
    
    # Evaluation sequence (1-4)
    evaluation_number = db.Column(db.Integer, nullable=False)  # 1, 2, 3, or 4
    
    # Evaluation criteria (each 0-5 marks, total 5 marks)
    progress_quality = db.Column(db.Float)  # 0-1.5 marks
    documentation = db.Column(db.Float)  # 0-1 mark
    communication = db.Column(db.Float)  # 0-1 mark
    technical_skills = db.Column(db.Float)  # 0-1 mark
    commitment = db.Column(db.Float)  # 0-0.5 marks
    
    total_marks = db.Column(db.Float)  # 0-5 marks
    comments = db.Column(db.Text)
    
    # Status tracking
    status = db.Column(db.String(50), default='pending')  # pending, submitted
    due_before = db.Column(db.String(100))  # 'initial_defense', 'midterm_defense', 'final_defense', 'thesis'
    submitted_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    group = db.relationship('Group', backref='supervisor_evaluations')
    supervisor = db.relationship('Faculty', backref='supervisor_evaluations')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'evaluation_id': self.evaluation_id,
            'group_id': self.group_id,
            'supervisor_id': self.supervisor_id,
            'evaluation_number': self.evaluation_number,
            'progress_quality': self.progress_quality,
            'documentation': self.documentation,
            'communication': self.communication,
            'technical_skills': self.technical_skills,
            'commitment': self.commitment,
            'total_marks': self.total_marks,
            'comments': self.comments,
            'status': self.status,
            'due_before': self.due_before,
            'submitted_at': self.submitted_at.isoformat() if self.submitted_at else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def calculate_total(self):
        """Calculate total marks (max 5)"""
        self.total_marks = (
            (self.progress_quality or 0) +
            (self.documentation or 0) +
            (self.communication or 0) +
            (self.technical_skills or 0) +
            (self.commitment or 0)
        )
        # Ensure max 5 marks
        if self.total_marks > 5:
            self.total_marks = 5.0
        return self.total_marks
