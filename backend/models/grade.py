"""
Grade models for FYP Management System
Phase 9: Final Grading & Completion

Tables:
- final_grades: Final grade compilation and letter grades
"""
from models.user import db
from datetime import datetime


class FinalGrade(db.Model):
    """
    Final Grade model - Stores compiled final grades
    
    Phase 9: Final grade calculation from all components
    
    Grade Components (Total 100%):
    - Proposal Defense: 10%
    - SRS Document: 10%
    - Supervisor Evaluation: 20%
    - Initial Defense: 10%
    - Midterm Defense: 15%
    - Final Defense: 25%
    - Final Thesis: 10%
    """
    __tablename__ = 'final_grades'
    
    grade_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False, unique=True)
    
    # Component scores (0-100)
    proposal_defense_score = db.Column(db.Float)
    srs_score = db.Column(db.Float)
    supervisor_evaluation_score = db.Column(db.Float)
    initial_defense_score = db.Column(db.Float)
    midterm_defense_score = db.Column(db.Float)
    final_defense_score = db.Column(db.Float)
    final_thesis_score = db.Column(db.Float)
    
    # Final grade
    total_score = db.Column(db.Float)
    letter_grade = db.Column(db.String(2))
    
    # Status
    is_finalized = db.Column(db.Boolean, default=False)
    finalized_at = db.Column(db.DateTime)
    finalized_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, onupdate=datetime.utcnow)
    
    # Relationships
    student = db.relationship('Student', backref='final_grade')
    finalizer = db.relationship('User', foreign_keys=[finalized_by])
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'grade_id': self.grade_id,
            'student_id': self.student_id,
            'proposal_defense_score': self.proposal_defense_score,
            'srs_score': self.srs_score,
            'supervisor_evaluation_score': self.supervisor_evaluation_score,
            'initial_defense_score': self.initial_defense_score,
            'midterm_defense_score': self.midterm_defense_score,
            'final_defense_score': self.final_defense_score,
            'final_thesis_score': self.final_thesis_score,
            'total_score': self.total_score,
            'letter_grade': self.letter_grade,
            'is_finalized': self.is_finalized,
            'finalized_at': self.finalized_at.isoformat() if self.finalized_at else None,
            'finalized_by': self.finalized_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
    
    def calculate_total(self):
        """Calculate weighted total score"""
        components = [
            (self.proposal_defense_score, 0.10),
            (self.srs_score, 0.10),
            (self.supervisor_evaluation_score, 0.20),
            (self.initial_defense_score, 0.10),
            (self.midterm_defense_score, 0.15),
            (self.final_defense_score, 0.25),
            (self.final_thesis_score, 0.10)
        ]
        
        # Check if all components exist
        if any(score is None for score, _ in components):
            return None
        
        # Calculate weighted sum
        total = sum(score * weight for score, weight in components)
        self.total_score = round(total, 2)
        return self.total_score
    
    def assign_letter_grade(self):
        """Assign letter grade based on total score"""
        if self.total_score is None:
            return None
        
        if self.total_score >= 85:
            self.letter_grade = 'A'
        elif self.total_score >= 80:
            self.letter_grade = 'B+'
        elif self.total_score >= 75:
            self.letter_grade = 'B'
        elif self.total_score >= 70:
            self.letter_grade = 'C+'
        elif self.total_score >= 65:
            self.letter_grade = 'C'
        else:
            self.letter_grade = 'F'
        
        return self.letter_grade
    
    def is_complete(self):
        """Check if all grade components are present"""
        return all([
            self.proposal_defense_score is not None,
            self.srs_score is not None,
            self.supervisor_evaluation_score is not None,
            self.initial_defense_score is not None,
            self.midterm_defense_score is not None,
            self.final_defense_score is not None,
            self.final_thesis_score is not None
        ])
