"""
Group and Partner Request models for FYP Management System
New Feature: Group Formation System

Tables:
- groups: Formal group records
- partner_requests: Partner matching requests between students
"""
from models.user import db
from datetime import datetime


class Group(db.Model):
    """
    Formal group records
    Purpose: Store group metadata separate from student records
    Note: Table name is 'student_groups' because 'groups' is a MySQL reserved keyword
    """
    __tablename__ = 'student_groups'
    
    group_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_name = db.Column(db.String(100), nullable=True)  # Optional group name
    created_by = db.Column(db.Integer, db.ForeignKey('users.user_id', ondelete='CASCADE'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    max_members = db.Column(db.Integer, default=2, nullable=False)  # 2 or 3 students
    current_member_count = db.Column(db.Integer, default=1, nullable=False)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id', ondelete='SET NULL'), nullable=True, index=True)
    supervisor_name = db.Column(db.String(200), nullable=True)
    supervisor_assigned_at = db.Column(db.DateTime, nullable=True)
    has_supervisor = db.Column(db.SmallInteger, default=0, nullable=False, index=True)  # 1 = yes, 0 = no
    
    def __repr__(self):
        return f'<Group {self.group_id} - {self.group_name or "Unnamed"}>'
    
    def can_add_member(self):
        """Check if group can accept more members"""
        return self.current_member_count < self.max_members
    
    def to_dict(self):
        """Convert group to dictionary"""
        return {
            'group_id': self.group_id,
            'group_name': self.group_name,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'is_active': self.is_active,
            'max_members': self.max_members,
            'current_member_count': self.current_member_count,
            'available_slots': self.max_members - self.current_member_count,
            'supervisor_id': self.supervisor_id,
            'supervisor_name': self.supervisor_name,
            'supervisor_assigned_at': self.supervisor_assigned_at.isoformat() if self.supervisor_assigned_at else None,
            'has_supervisor': self.has_supervisor
        }


class PartnerRequest(db.Model):
    """
    Partner matching requests between students
    Purpose: Manage group formation workflow
    
    Business Rules:
    - Students can only send requests to same semester AND same department
    - Once accepted, both students get same group_id
    - All other pending requests are auto-cancelled
    """
    __tablename__ = 'partner_requests'
    
    request_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('students.student_id', ondelete='CASCADE'), nullable=False, index=True)
    receiver_id = db.Column(db.Integer, db.ForeignKey('students.student_id', ondelete='CASCADE'), nullable=False, index=True)
    status = db.Column(
        db.Enum('pending', 'accepted', 'rejected', 'cancelled'),
        default='pending',
        nullable=False,
        index=True
    )
    message = db.Column(db.Text, nullable=True)  # Optional message from sender
    sent_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    responded_at = db.Column(db.DateTime, nullable=True)
    
    # Relationships
    sender = db.relationship('Student', foreign_keys=[sender_id], backref='sent_requests')
    receiver = db.relationship('Student', foreign_keys=[receiver_id], backref='received_requests')
    
    __table_args__ = (
        db.UniqueConstraint('sender_id', 'receiver_id', name='unique_request'),
        db.CheckConstraint('sender_id != receiver_id', name='no_self_request'),
    )
    
    def __repr__(self):
        return f'<PartnerRequest {self.request_id} - {self.status}>'
    
    def accept(self):
        """Mark request as accepted"""
        self.status = 'accepted'
        self.responded_at = datetime.utcnow()
    
    def reject(self):
        """Mark request as rejected"""
        self.status = 'rejected'
        self.responded_at = datetime.utcnow()
    
    def cancel(self):
        """Mark request as cancelled"""
        self.status = 'cancelled'
        self.responded_at = datetime.utcnow()
    
    def to_dict(self, include_user_details=False):
        """Convert request to dictionary"""
        result = {
            'request_id': self.request_id,
            'sender_id': self.sender_id,
            'receiver_id': self.receiver_id,
            'status': self.status,
            'message': self.message,
            'sent_at': self.sent_at.isoformat() if self.sent_at else None,
            'responded_at': self.responded_at.isoformat() if self.responded_at else None
        }
        
        if include_user_details:
            # Include sender and receiver details
            if self.sender:
                result['sender'] = {
                    'student_id': self.sender.student_id,
                    'registration_number': self.sender.registration_number,
                    'name': f"{self.sender.user.first_name} {self.sender.user.last_name}",
                    'program': self.sender.program,
                    'semester': self.sender.semester
                }
            if self.receiver:
                result['receiver'] = {
                    'student_id': self.receiver.student_id,
                    'registration_number': self.receiver.registration_number,
                    'name': f"{self.receiver.user.first_name} {self.receiver.user.last_name}",
                    'program': self.receiver.program,
                    'semester': self.receiver.semester
                }
        
        return result



class SupervisorRequest(db.Model):
    """
    Supervisor selection requests from student groups
    Purpose: Manage supervisor assignment workflow with approval
    
    Business Rules:
    - Groups send request to supervisor
    - Supervisor must accept the request
    - Once accepted, group.has_supervisor = 1
    - Dashboard access blocked until supervisor accepts
    """
    __tablename__ = 'supervisor_requests'
    
    request_id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    group_id = db.Column(db.Integer, db.ForeignKey('student_groups.group_id', ondelete='CASCADE'), nullable=False, index=True)
    supervisor_id = db.Column(db.Integer, db.ForeignKey('faculty.faculty_id', ondelete='CASCADE'), nullable=False, index=True)
    status = db.Column(
        db.Enum('pending', 'accepted', 'rejected'),
        default='pending',
        nullable=False,
        index=True
    )
    message = db.Column(db.Text, nullable=True)
    requested_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    responded_at = db.Column(db.DateTime, nullable=True)
    
    # Relationships
    group = db.relationship('Group', backref='supervisor_requests')
    
    def __repr__(self):
        return f'<SupervisorRequest {self.request_id} - Group {self.group_id} → Supervisor {self.supervisor_id} - {self.status}>'
    
    def accept(self):
        """Mark request as accepted"""
        self.status = 'accepted'
        self.responded_at = datetime.utcnow()
    
    def reject(self):
        """Mark request as rejected"""
        self.status = 'rejected'
        self.responded_at = datetime.utcnow()
    
    def to_dict(self, include_details=False):
        """Convert request to dictionary"""
        result = {
            'request_id': self.request_id,
            'group_id': self.group_id,
            'supervisor_id': self.supervisor_id,
            'status': self.status,
            'message': self.message,
            'requested_at': self.requested_at.isoformat() if self.requested_at else None,
            'responded_at': self.responded_at.isoformat() if self.responded_at else None
        }
        
        if include_details:
            # Include group and supervisor details
            if self.group:
                from models.user import Student
                students = Student.query.filter_by(group_id=self.group_id).all()
                result['group'] = {
                    'group_id': self.group.group_id,
                    'group_name': self.group.group_name,
                    'member_count': self.group.current_member_count,
                    'students': [
                        {
                            'student_id': s.student_id,
                            'name': f"{s.user.first_name} {s.user.last_name}",
                            'registration_number': s.registration_number,
                            'program': s.program,
                            'semester': s.semester
                        } for s in students
                    ]
                }
            
            # Include supervisor details
            from models.user import Faculty
            supervisor = Faculty.query.get(self.supervisor_id)
            if supervisor:
                # Handle expertise_areas - could be string or list
                if supervisor.expertise_areas:
                    if isinstance(supervisor.expertise_areas, str):
                        expertise = supervisor.expertise_areas.split(',')
                    elif isinstance(supervisor.expertise_areas, list):
                        expertise = supervisor.expertise_areas
                    else:
                        expertise = []
                else:
                    expertise = []
                
                result['supervisor'] = {
                    'faculty_id': supervisor.faculty_id,
                    'name': f"{supervisor.user.first_name} {supervisor.user.last_name}",
                    'email': supervisor.user.email,
                    'designation': supervisor.designation,
                    'department': supervisor.department,
                    'expertise_areas': expertise
                }
        
        return result
