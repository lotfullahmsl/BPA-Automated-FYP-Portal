"""
Proposal models for FYP Management System
Phase 1: Proposal Submission
Phase 2: Proposal Evaluation

Tables:
- proposals: FYP proposal submissions
- proposal_evaluations: Panel member evaluations (Phase 2)
- proposal_comments: Discussion threads (Phase 2)
"""
from models.user import db
from datetime import datetime, timedelta


class Proposal(db.Model):
    """
    FYP Proposal submissions
    User Flow: Ahmed's group submits "AI-Powered Disease Diagnosis System"
    """
    __tablename__ = 'proposals'
    
    proposal_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, nullable=False, index=True)
    title = db.Column(db.String(500), nullable=False)
    problem_statement = db.Column(db.Text, nullable=False)
    objectives = db.Column(db.Text, nullable=False)
    methodology = db.Column(db.Text, nullable=False)
    expected_outcomes = db.Column(db.Text, nullable=True)
    domain = db.Column(db.String(100), nullable=True)  # For supervisor matching
    keywords = db.Column(db.JSON, nullable=True)  # Array of keywords
    technologies = db.Column(db.JSON, nullable=True)  # Array of technologies
    document_path = db.Column(db.String(500), nullable=True)  # PDF file path
    status = db.Column(
        db.Enum('draft', 'submitted', 'under_review', 'approved', 'rejected', 'revision_required'),
        default='draft',
        nullable=False,
        index=True
    )
    submission_date = db.Column(db.DateTime, nullable=True)
    approval_date = db.Column(db.DateTime, nullable=True)
    approved_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    revision_count = db.Column(db.Integer, default=0, nullable=False)
    deadline = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f'<Proposal {self.proposal_id} - {self.title[:50]}>'
    
    def submit(self):
        """
        Submit proposal for review
        Sets submission_date and deadline (30 days from submission)
        """
        self.status = 'submitted'
        self.submission_date = datetime.utcnow()
        self.deadline = (datetime.utcnow() + timedelta(days=30)).date()
    
    def to_dict(self):
        """Convert proposal to dictionary"""
        return {
            'proposal_id': self.proposal_id,
            'group_id': self.group_id,
            'title': self.title,
            'problem_statement': self.problem_statement,
            'objectives': self.objectives,
            'methodology': self.methodology,
            'expected_outcomes': self.expected_outcomes,
            'domain': self.domain,
            'keywords': self.keywords,
            'technologies': self.technologies,
            'document_path': self.document_path,
            'status': self.status,
            'submission_date': self.submission_date.isoformat() if self.submission_date else None,
            'approval_date': self.approval_date.isoformat() if self.approval_date else None,
            'approved_by': self.approved_by,
            'rejection_reason': self.rejection_reason,
            'revision_count': self.revision_count,
            'deadline': self.deadline.isoformat() if self.deadline else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class ProposalEvaluation(db.Model):
    """
    Panel member evaluations (Phase 2)
    User Flow: Dr. Ayesha, Dr. Bilal, Dr. Fatima evaluate proposals
    """
    __tablename__ = 'proposal_evaluations'
    
    evaluation_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    proposal_id = db.Column(db.Integer, db.ForeignKey('proposals.proposal_id', ondelete='CASCADE'), nullable=False, index=True)
    evaluator_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id'), nullable=False)
    problem_clarity_score = db.Column(db.Integer, nullable=True)  # 0-20
    objectives_clarity_score = db.Column(db.Integer, nullable=True)  # 0-15
    methodology_soundness_score = db.Column(db.Integer, nullable=True)  # 0-25
    innovation_feasibility_score = db.Column(db.Integer, nullable=True)  # 0-20
    literature_review_score = db.Column(db.Integer, nullable=True)  # 0-10
    presentation_quality_score = db.Column(db.Integer, nullable=True)  # 0-10
    total_score = db.Column(db.Integer, nullable=True)  # Sum of all scores (max 100)
    comments = db.Column(db.Text, nullable=True)
    recommendation = db.Column(db.Enum('approve', 'reject', 'revision_required'), nullable=True)
    evaluated_at = db.Column(db.DateTime, nullable=True)
    
    __table_args__ = (
        db.UniqueConstraint('proposal_id', 'evaluator_id', name='unique_evaluation'),
    )
    
    def __repr__(self):
        return f'<ProposalEvaluation {self.evaluation_id} - Proposal {self.proposal_id}>'
    
    def calculate_total_score(self):
        """Calculate total score from individual components"""
        scores = [
            self.problem_clarity_score or 0,
            self.objectives_clarity_score or 0,
            self.methodology_soundness_score or 0,
            self.innovation_feasibility_score or 0,
            self.literature_review_score or 0,
            self.presentation_quality_score or 0
        ]
        self.total_score = sum(scores)
        return self.total_score
    
    def to_dict(self):
        """Convert evaluation to dictionary"""
        return {
            'evaluation_id': self.evaluation_id,
            'proposal_id': self.proposal_id,
            'evaluator_id': self.evaluator_id,
            'problem_clarity_score': self.problem_clarity_score,
            'objectives_clarity_score': self.objectives_clarity_score,
            'methodology_soundness_score': self.methodology_soundness_score,
            'innovation_feasibility_score': self.innovation_feasibility_score,
            'literature_review_score': self.literature_review_score,
            'presentation_quality_score': self.presentation_quality_score,
            'total_score': self.total_score,
            'comments': self.comments,
            'recommendation': self.recommendation,
            'evaluated_at': self.evaluated_at.isoformat() if self.evaluated_at else None
        }


class ProposalComment(db.Model):
    """
    Discussion threads on proposals (Phase 2)
    """
    __tablename__ = 'proposal_comments'
    
    comment_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    proposal_id = db.Column(db.Integer, db.ForeignKey('proposals.proposal_id', ondelete='CASCADE'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    comment_text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    
    def __repr__(self):
        return f'<ProposalComment {self.comment_id} - Proposal {self.proposal_id}>'
    
    def to_dict(self):
        """Convert comment to dictionary"""
        return {
            'comment_id': self.comment_id,
            'proposal_id': self.proposal_id,
            'user_id': self.user_id,
            'comment_text': self.comment_text,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
