"""
Authentication routes for FYP Management System
Phase 0: User registration, login, and verification

User Flow:
- Chapter 1: Ahmed, Sara, Hassan register
- Login with email and password
- Receive JWT token (24-hour expiry)
"""
from flask import Blueprint, request, jsonify
from models.user import db, User, Student, Faculty, Coordinator
from utils.validators import (
    validate_email, validate_password_strength, hash_password, verify_password,
    validate_registration_number, validate_cgpa, validate_semester, validate_name
)
from services.auth_service import generate_token
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

# Create blueprint
bp = Blueprint('auth', __name__)


@bp.route('/register', methods=['POST'])
def register():
    """
    Register new user account
    
    User Flow: Ahmed registers with:
    - Email: 01-131-192-036@student.bahria.edu.pk
    - Password: SecurePass123
    - Name: Ahmed Khan
    - Role: student
    - Registration: 01-131-192-036
    - CGPA: 3.2
    - Semester: 7
    
    Request Body:
        {
            "email": "string",
            "password": "string",
            "first_name": "string",
            "last_name": "string",
            "role": "student|faculty|coordinator",
            "registration_number": "string" (if student),
            "program": "string" (if student),
            "semester": int (if student),
            "cgpa": float (if student),
            "employee_id": "string" (if faculty/coordinator)
        }
    
    Returns:
        201: User created successfully
        400: Validation error
        409: Email already exists
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        email = data.get('email', '').strip()
        password = data.get('password', '')
        first_name = data.get('first_name', '').strip()
        last_name = data.get('last_name', '').strip()
        role = data.get('role', '').strip().lower()
        
        # Validate email
        is_valid, error = validate_email(email)
        if not is_valid:
            return jsonify({'success': False, 'error': error}), 400
        
        # Check if email already exists
        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            return jsonify({'success': False, 'error': 'Email already exists'}), 409
        
        # Validate password
        is_valid, error = validate_password_strength(password)
        if not is_valid:
            return jsonify({'success': False, 'error': error}), 400
        
        # Validate names
        is_valid, error = validate_name(first_name, "First name")
        if not is_valid:
            return jsonify({'success': False, 'error': error}), 400
        
        is_valid, error = validate_name(last_name, "Last name")
        if not is_valid:
            return jsonify({'success': False, 'error': error}), 400
        
        # Validate role
        valid_roles = ['student', 'supervisor', 'coordinator', 'panel_member', 'admin']
        if role not in valid_roles:
            return jsonify({'success': False, 'error': f'Invalid role. Must be one of: {", ".join(valid_roles)}'}), 400
        
        # Hash password
        password_hash = hash_password(password)
        
        # Create user record
        new_user = User(
            email=email,
            password_hash=password_hash,
            first_name=first_name,
            last_name=last_name,
            role=role,
            is_active=True
        )
        
        db.session.add(new_user)
        db.session.flush()  # Get user_id without committing
        
        # Create role-specific record
        if role == 'student':
            # Validate student-specific fields
            registration_number = data.get('registration_number', '').strip()
            program = data.get('program', '').strip()
            semester = data.get('semester')
            cgpa = data.get('cgpa')
            
            is_valid, error = validate_registration_number(registration_number)
            if not is_valid:
                db.session.rollback()
                return jsonify({'success': False, 'error': error}), 400
            
            # Check if registration number already exists
            existing_student = Student.query.filter_by(registration_number=registration_number).first()
            if existing_student:
                db.session.rollback()
                return jsonify({'success': False, 'error': 'Registration number already exists'}), 409
            
            if not program:
                db.session.rollback()
                return jsonify({'success': False, 'error': 'Program is required for students'}), 400
            
            is_valid, error = validate_semester(semester)
            if not is_valid:
                db.session.rollback()
                return jsonify({'success': False, 'error': error}), 400
            
            is_valid, error = validate_cgpa(cgpa)
            if not is_valid:
                db.session.rollback()
                return jsonify({'success': False, 'error': error}), 400
            
            # Create student record
            new_student = Student(
                user_id=new_user.user_id,
                registration_number=registration_number,
                program=program,
                semester=int(semester),
                cgpa=float(cgpa)
            )
            
            # Check eligibility (CGPA >= 2.5 AND semester >= 7)
            new_student.check_eligibility()
            
            db.session.add(new_student)
        
        elif role in ['supervisor', 'panel_member']:
            # Create faculty record
            employee_id = data.get('employee_id', '').strip()
            designation = data.get('designation', '').strip()
            department = data.get('department', '').strip()
            expertise_areas = data.get('expertise_areas', [])
            
            if not employee_id:
                db.session.rollback()
                return jsonify({'success': False, 'error': 'Employee ID is required for faculty'}), 400
            
            # Check if employee ID already exists
            existing_faculty = Faculty.query.filter_by(employee_id=employee_id).first()
            if existing_faculty:
                db.session.rollback()
                return jsonify({'success': False, 'error': 'Employee ID already exists'}), 409
            
            new_faculty = Faculty(
                user_id=new_user.user_id,
                employee_id=employee_id,
                designation=designation,
                department=department,
                expertise_areas=expertise_areas if isinstance(expertise_areas, list) else []
            )
            
            db.session.add(new_faculty)
        
        elif role == 'coordinator':
            # Create coordinator record
            employee_id = data.get('employee_id', '').strip()
            department = data.get('department', '').strip()
            assigned_semester = data.get('assigned_semester', '').strip()
            
            if not employee_id:
                db.session.rollback()
                return jsonify({'success': False, 'error': 'Employee ID is required for coordinators'}), 400
            
            # Check if employee ID already exists
            existing_coordinator = Coordinator.query.filter_by(employee_id=employee_id).first()
            if existing_coordinator:
                db.session.rollback()
                return jsonify({'success': False, 'error': 'Employee ID already exists'}), 409
            
            new_coordinator = Coordinator(
                user_id=new_user.user_id,
                employee_id=employee_id,
                department=department,
                assigned_semester=assigned_semester
            )
            
            db.session.add(new_coordinator)
        
        # Commit transaction
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Registration successful',
            'user_id': new_user.user_id,
            'email': new_user.email,
            'role': new_user.role
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': f'Registration failed: {str(e)}'}), 500


@bp.route('/login', methods=['POST'])
def login():
    """
    Authenticate user and generate JWT token
    
    User Flow: Ahmed logs in with email and password
    Receives JWT token valid for 24 hours
    
    Request Body:
        {
            "email": "string",
            "password": "string"
        }
    
    Returns:
        200: Login successful with JWT token
        400: Validation error
        401: Invalid credentials
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        email = data.get('email', '').strip()
        password = data.get('password', '')
        
        if not email or not password:
            return jsonify({'success': False, 'error': 'Email and password are required'}), 400
        
        # Find user by email
        user = User.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'success': False, 'error': 'Invalid email or password'}), 401
        
        # Verify password
        if not verify_password(password, user.password_hash):
            return jsonify({'success': False, 'error': 'Invalid email or password'}), 401
        
        # Check if user is active
        if not user.is_active:
            return jsonify({'success': False, 'error': 'Account is deactivated'}), 401
        
        # Update last login
        user.last_login = datetime.utcnow()
        db.session.commit()
        
        # Generate JWT token
        access_token = generate_token(user.user_id, user.role, user.email)
        
        # Get role-specific data
        role_data = None
        if user.role == 'student' and user.student:
            role_data = user.student.to_dict()
        elif user.role in ['supervisor', 'panel_member'] and user.faculty:
            role_data = user.faculty.to_dict()
        elif user.role == 'coordinator' and user.coordinator:
            role_data = user.coordinator.to_dict()
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'access_token': access_token,
            'user': user.to_dict(),
            'role_data': role_data
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': f'Login failed: {str(e)}'}), 500


@bp.route('/verify', methods=['GET'])
@jwt_required()
def verify_token():
    """
    Verify JWT token validity
    
    User Flow: Frontend checks if token is still valid
    
    Returns:
        200: Token is valid
        401: Token is invalid or expired
    """
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'success': False, 'error': 'User not found'}), 404
        
        if not user.is_active:
            return jsonify({'success': False, 'error': 'Account is deactivated'}), 401
        
        return jsonify({
            'success': True,
            'message': 'Token is valid',
            'user': user.to_dict()
        }), 200
    
    except Exception as e:
        return jsonify({'success': False, 'error': f'Verification failed: {str(e)}'}), 500


@bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    """
    Change user password
    
    Request Body:
        {
            "old_password": "string",
            "new_password": "string"
        }
    
    Returns:
        200: Password changed successfully
        400: Validation error
        401: Invalid old password
    """
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        old_password = data.get('old_password', '')
        new_password = data.get('new_password', '')
        
        if not old_password or not new_password:
            return jsonify({'success': False, 'error': 'Old password and new password are required'}), 400
        
        # Get user
        user = User.query.get(user_id)
        if not user:
            return jsonify({'success': False, 'error': 'User not found'}), 404
        
        # Verify old password
        if not verify_password(old_password, user.password_hash):
            return jsonify({'success': False, 'error': 'Invalid old password'}), 401
        
        # Validate new password
        is_valid, error = validate_password_strength(new_password)
        if not is_valid:
            return jsonify({'success': False, 'error': error}), 400
        
        # Hash and update password
        user.password_hash = hash_password(new_password)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Password changed successfully'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': f'Password change failed: {str(e)}'}), 500



@bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """
    Get current user info with updated group_id
    This ensures frontend has latest user data including group status
    
    Returns:
        User data with current group_id from database
    """
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        user_data = user.to_dict()
        
        # If student, include group_id from students table
        if user.role == 'student':
            student = Student.query.filter_by(user_id=user_id).first()
            if student:
                user_data['group_id'] = student.group_id
                user_data['student_id'] = student.student_id
                user_data['semester'] = student.semester
                user_data['program'] = student.program
                user_data['cgpa'] = float(student.cgpa) if student.cgpa else None
        
        return jsonify({
            'success': True,
            'user': user_data
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
