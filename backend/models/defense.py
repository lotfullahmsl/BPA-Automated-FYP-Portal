"""
Defense models for FYP Management System
Guide's Phase 3: Proposal Defense Scheduling

Tables:
- proposal_defenses: Proposal defense scheduling
- defense_panels: Defense panel members
- defense_evaluations: Defense evaluation scores
"""
from models.user import db
from datetime import datetime


class ProposalDefense(db.Model):
    """
    Defense model - Supports multiple defense sessions
    
    Phase 3: Proposal Defense (after proposal approval)
    Phase 8: Initial, Midterm, Final Defenses (during project development)
    
    Defense Types:
    - proposal: Proposal defense (Phase 3) - 10% weight
    - srs: SRS document defense - 10% weight
    - initial: Initial defense (Jan 2026) - 10% weight
    - midterm: Midterm defense (Mar 2026) - 15% weight
    - final: Final defense (May 2026) - 25% weight
    """
    __tablename__ = 'proposal_defenses'
    
    defense_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    proposal_id = db.Column(db.Integer, db.ForeignKey('proposals.proposal_id'), nullable=False)
    defense_type = db.Column(db.String(50), default='proposal')  # proposal, initial, midterm, final
    defense_date = db.Column(db.DateTime, nullable=False)
    defense_time = db.Column(db.Time, nullable=False)
    location = db.Column(db.String(200), nullable=False)  # Room D-205
    duration_minutes = db.Column(db.Integer, default=60)
    status = db.Column(db.String(50), default='scheduled')  # scheduled, completed, cancelled, rescheduled
    presentation_file_id = db.Column(db.Integer, db.ForeignKey('documents.document_id'))  # Uploaded presentation
    presentation_submitted_at = db.Column(db.DateTime)  # When presentation was submitted
    result = db.Column(db.String(50))  # pass, fail, conditional_pass
    average_score = db.Column(db.Float)
    weight_percentage = db.Column(db.Float)  # For Phase 8: 30%, 30%, 40%
    scheduled_by = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, onupdate=datetime.utcnow)
    
    # Relationships
    proposal = db.relationship('Proposal', backref='defenses')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'defense_id': self.defense_id,
            'proposal_id': self.proposal_id,
            'defense_type': self.defense_type,
            'defense_date': self.defense_date.isoformat() if self.defense_date else None,
            'defense_time': self.defense_time.isoformat() if self.defense_time else None,
            'location': self.location,
            'duration_minutes': self.duration_minutes,
            'status': self.status,
            'presentation_file_id': self.presentation_file_id,
            'presentation_submitted_at': self.presentation_submitted_at.isoformat() if self.presentation_submitted_at else None,
            'result': self.result,
            'average_score': self.average_score,
            'weight_percentage': self.weight_percentage,
            'scheduled_by': self.scheduled_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class DefensePanel(db.Model):
    """
    Defense Panel model - Panel members for defense
    
    User Flow: Assign 3-5 faculty members to defense panel
    """
    __tablename__ = 'defense_panels'
    
    panel_member_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    defense_id = db.Column(db.Integer, db.ForeignKey('proposal_defenses.defense_id'), nullable=False)
    faculty_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=False)
    role = db.Column(db.String(50), default='member')  # chair, member, external
    invitation_status = db.Column(db.String(50), default='pending')  # pending, accepted, declined
    invited_at = db.Column(db.DateTime, default=datetime.utcnow)
    responded_at = db.Column(db.DateTime)
    
    # Relationships
    defense = db.relationship('ProposalDefense', backref='panel_members')
    faculty = db.relationship('Faculty', backref='defense_panels')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'panel_member_id': self.panel_member_id,
            'defense_id': self.defense_id,
            'faculty_id': self.faculty_id,
            'role': self.role,
            'invitation_status': self.invitation_status,
            'invited_at': self.invited_at.isoformat() if self.invited_at else None,
            'responded_at': self.responded_at.isoformat() if self.responded_at else None
        }


class DefenseEvaluation(db.Model):
    """
    Defense Evaluation model - Panel member evaluation scores
    
    User Flow: Panel members evaluate defense presentation
    
    Scoring Criteria (Total: 100 points):
    - Presentation Quality: 0-25 points
    - Problem Understanding: 0-20 points
    - Solution Approach: 0-25 points
    - Technical Knowledge: 0-15 points
    - Q&A Performance: 0-15 points
    """
    __tablename__ = 'defense_evaluations'
    
    evaluation_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    defense_id = db.Column(db.Integer, db.ForeignKey('proposal_defenses.defense_id'), nullable=False)
    evaluator_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=False)
    
    # Scoring criteria
    presentation_quality = db.Column(db.Integer)  # 0-25
    problem_understanding = db.Column(db.Integer)  # 0-20
    solution_approach = db.Column(db.Integer)  # 0-25
    technical_knowledge = db.Column(db.Integer)  # 0-15
    qa_performance = db.Column(db.Integer)  # 0-15
    total_score = db.Column(db.Integer)  # 0-100
    
    comments = db.Column(db.Text)
    recommendation = db.Column(db.String(50))  # pass, fail, conditional_pass
    evaluated_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    defense = db.relationship('ProposalDefense', backref='evaluations')
    evaluator = db.relationship('Faculty', backref='defense_evaluations')
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'evaluation_id': self.evaluation_id,
            'defense_id': self.defense_id,
            'evaluator_id': self.evaluator_id,
            'presentation_quality': self.presentation_quality,
            'problem_understanding': self.problem_understanding,
            'solution_approach': self.solution_approach,
            'technical_knowledge': self.technical_knowledge,
            'qa_performance': self.qa_performance,
            'total_score': self.total_score,
            'comments': self.comments,
            'recommendation': self.recommendation,
            'evaluated_at': self.evaluated_at.isoformat() if self.evaluated_at else None
        }
    
    def calculate_total(self):
        """Calculate total score"""
        self.total_score = (
            (self.presentation_quality or 0) +
            (self.problem_understanding or 0) +
            (self.solution_approach or 0) +
            (self.technical_knowledge or 0) +
            (self.qa_performance or 0)
        )
        return self.total_score
