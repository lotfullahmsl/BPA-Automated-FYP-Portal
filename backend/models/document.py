"""
Document models for FYP Management System
Phase 1: Document Upload & Plagiarism Detection
Phase 5: SRS Development

Tables:
- documents: File uploads (proposals, SRS, thesis)
- document_versions: Version history (Phase 5)
- plagiarism_reports: Turnitin results
"""
from models.user import db
from datetime import datetime


class Document(db.Model):
    """
    File uploads for proposals, SRS, thesis, etc.
    User Flow: Ahmed uploads "AI_Disease_Diagnosis.pdf" (8.5 MB)
    """
    __tablename__ = 'documents'
    
    document_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    uploaded_by = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    group_id = db.Column(db.Integer, nullable=False, index=True)
    document_type = db.Column(
        db.Enum('proposal', 'srs', 'thesis', 'presentation', 'other'),
        nullable=False
    )
    file_name = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    file_size = db.Column(db.Integer, nullable=False)  # Size in bytes
    file_checksum = db.Column(db.String(64), nullable=True)  # MD5 hash
    version = db.Column(db.Integer, default=1, nullable=False)
    upload_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    
    # Relationships
    plagiarism_report = db.relationship('PlagiarismReport', backref='document', uselist=False, cascade='all, delete-orphan')
    versions = db.relationship('DocumentVersion', backref='document', cascade='all, delete-orphan')
    
    __table_args__ = (
        db.Index('idx_group_type', 'group_id', 'document_type'),
    )
    
    def __repr__(self):
        return f'<Document {self.document_id} - {self.file_name}>'
    
    def to_dict(self):
        """Convert document to dictionary"""
        return {
            'document_id': self.document_id,
            'uploaded_by': self.uploaded_by,
            'group_id': self.group_id,
            'document_type': self.document_type,
            'file_name': self.file_name,
            'file_path': self.file_path,
            'file_size': self.file_size,
            'file_checksum': self.file_checksum,
            'version': self.version,
            'upload_date': self.upload_date.isoformat() if self.upload_date else None
        }


class DocumentVersion(db.Model):
    """
    Version history for documents (Phase 5 - SRS revisions)
    """
    __tablename__ = 'document_versions'
    
    version_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.document_id', ondelete='CASCADE'), nullable=False, index=True)
    version_number = db.Column(db.Integer, nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    changes_description = db.Column(db.Text, nullable=True)
    
    def __repr__(self):
        return f'<DocumentVersion {self.version_id} - Doc {self.document_id} v{self.version_number}>'
    
    def to_dict(self):
        """Convert version to dictionary"""
        return {
            'version_id': self.version_id,
            'document_id': self.document_id,
            'version_number': self.version_number,
            'file_path': self.file_path,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'changes_description': self.changes_description
        }


class PlagiarismReport(db.Model):
    """
    Turnitin plagiarism check results
    User Flow: Ahmed's proposal → 18% similarity score
    """
    __tablename__ = 'plagiarism_reports'
    
    report_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    document_id = db.Column(db.Integer, db.ForeignKey('documents.document_id', ondelete='CASCADE'), unique=True, nullable=False)
    turnitin_id = db.Column(db.String(255), nullable=True)  # External service ID
    similarity_score = db.Column(db.Numeric(5, 2), nullable=True)  # Percentage (0-100)
    report_url = db.Column(db.String(500), nullable=True)
    status = db.Column(
        db.Enum('processing', 'completed', 'failed'),
        default='processing',
        nullable=False,
        index=True
    )
    checked_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    completed_at = db.Column(db.DateTime, nullable=True)
    
    def __repr__(self):
        return f'<PlagiarismReport {self.report_id} - Doc {self.document_id} ({self.similarity_score}%)>'
    
    def to_dict(self):
        """Convert plagiarism report to dictionary"""
        return {
            'report_id': self.report_id,
            'document_id': self.document_id,
            'turnitin_id': self.turnitin_id,
            'similarity_score': float(self.similarity_score) if self.similarity_score else None,
            'report_url': self.report_url,
            'status': self.status,
            'checked_at': self.checked_at.isoformat() if self.checked_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }
