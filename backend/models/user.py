"""
User models for FYP Management System
Phase 0: Authentication & User Management

Tables:
- users: Core authentication (all users)
- students: Student-specific information
- faculty: Faculty member information
- coordinators: FYP coordinator information
"""
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class User(db.Model):
    """
    Core user table for authentication
    All users (students, faculty, coordinators) have a record here
    """
    __tablename__ = 'users'
    
    user_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    first_name = db.Column(db.String(100), nullable=False)
    last_name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.Enum('student', 'supervisor', 'coordinator', 'panel_member', 'admin', 'hod'), nullable=False, index=True)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    last_login = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    student = db.relationship('Student', backref='user', uselist=False, cascade='all, delete-orphan')
    faculty = db.relationship('Faculty', backref='user', uselist=False, cascade='all, delete-orphan')
    coordinator = db.relationship('Coordinator', backref='user', uselist=False, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<User {self.email} ({self.role})>'
    
    def to_dict(self):
        """Convert user to dictionary (exclude password_hash)"""
        return {
            'user_id': self.user_id,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': f"{self.first_name} {self.last_name}",
            'role': self.role,
            'is_active': self.is_active,
            'last_login': self.last_login.isoformat() if self.last_login else None,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class Student(db.Model):
    """
    Student-specific information
    User Flow: Ahmed (CGPA 3.2), Sara (CGPA 3.5), Hassan (CGPA 2.9)
    """
    __tablename__ = 'students'
    
    student_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id', ondelete='CASCADE'), unique=True, nullable=False)
    registration_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    program = db.Column(db.String(100), nullable=False)  # e.g., "BS Software Engineering"
    semester = db.Column(db.Integer, nullable=False)  # Current semester (7, 8, etc.)
    cgpa = db.Column(db.Numeric(3, 2), nullable=True)  # e.g., 3.20
    is_eligible_fyp = db.Column(db.Boolean, default=False, nullable=False, index=True)
    registration_status = db.Column(
        db.Enum('not_registered', 'registered', 'in_progress', 'completed'),
        default='not_registered',
        nullable=False
    )
    group_id = db.Column(db.Integer, nullable=True, index=True)  # Links students in same group
    github_username = db.Column(db.String(100), nullable=True)
    
    def __repr__(self):
        return f'<Student {self.registration_number} - {self.user.first_name}>'
    
    def check_eligibility(self):
        """
        Check if student is eligible for FYP
        Criteria: CGPA >= 2.5 AND semester >= 7
        User Flow: Ahmed (3.2, sem 7) ✓, Sara (3.5, sem 7) ✓, Hassan (2.9, sem 7) ✓
        """
        if self.cgpa and self.semester:
            self.is_eligible_fyp = (float(self.cgpa) >= 2.5 and self.semester >= 7)
        return self.is_eligible_fyp
    
    def to_dict(self):
        """Convert student to dictionary"""
        return {
            'student_id': self.student_id,
            'user_id': self.user_id,
            'registration_number': self.registration_number,
            'program': self.program,
            'semester': self.semester,
            'cgpa': float(self.cgpa) if self.cgpa else None,
            'is_eligible_fyp': self.is_eligible_fyp,
            'registration_status': self.registration_status,
            'group_id': self.group_id,
            'github_username': self.github_username,
            'user': self.user.to_dict() if self.user else None
        }


class Faculty(db.Model):
    """
    Faculty member information
    User Flow: Dr. Amna Tariq (expertise: AI, ML, Neural Networks, Computer Vision)
    """
    __tablename__ = 'faculty'
    
    faculty_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id', ondelete='CASCADE'), unique=True, nullable=False)
    employee_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    designation = db.Column(db.String(100), nullable=True)  # e.g., "Assistant Professor"
    department = db.Column(db.String(100), nullable=True)  # e.g., "Computer Science"
    expertise_areas = db.Column(db.JSON, nullable=True)  # e.g., ["AI", "Machine Learning", "Neural Networks"]
    is_available_supervisor = db.Column(db.Boolean, default=True, nullable=False)
    max_supervision_load = db.Column(db.Integer, default=5, nullable=False)  # Maximum groups to supervise
    current_supervision_count = db.Column(db.Integer, default=0, nullable=False)  # Current number of groups
    
    def __repr__(self):
        return f'<Faculty {self.employee_id} - {self.user.first_name}>'
    
    def can_supervise(self):
        """Check if faculty can take more supervision assignments"""
        return self.is_available_supervisor and self.current_supervision_count < self.max_supervision_load
    
    def to_dict(self):
        """Convert faculty to dictionary"""
        return {
            'faculty_id': self.faculty_id,
            'user_id': self.user_id,
            'employee_id': self.employee_id,
            'designation': self.designation,
            'department': self.department,
            'expertise_areas': self.expertise_areas,
            'is_available_supervisor': self.is_available_supervisor,
            'max_supervision_load': self.max_supervision_load,
            'current_supervision_count': self.current_supervision_count,
            'available_slots': self.max_supervision_load - self.current_supervision_count,
            'user': self.user.to_dict() if self.user else None
        }


class Coordinator(db.Model):
    """
    FYP Coordinator information
    User Flow: Dr. Tamim Ahmad Khan
    """
    __tablename__ = 'coordinators'
    
    coordinator_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.user_id', ondelete='CASCADE'), unique=True, nullable=False)
    employee_id = db.Column(db.String(50), unique=True, nullable=False)
    department = db.Column(db.String(100), nullable=True)
    assigned_semester = db.Column(db.String(20), nullable=True)  # e.g., "Fall2025"
    
    def __repr__(self):
        return f'<Coordinator {self.employee_id} - {self.user.first_name}>'
    
    def to_dict(self):
        """Convert coordinator to dictionary"""
        return {
            'coordinator_id': self.coordinator_id,
            'user_id': self.user_id,
            'employee_id': self.employee_id,
            'department': self.department,
            'assigned_semester': self.assigned_semester,
            'user': self.user.to_dict() if self.user else None
        }
