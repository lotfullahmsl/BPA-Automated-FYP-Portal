"""
Validation utilities for FYP Management System
Phase 0: Input validation for authentication

User Flow: Ahmed registers with password validation
"""
import re
import bcrypt


def validate_email(email):
    """
    Validate email format
    Must be a valid university email format
    
    Args:
        email (str): Email address to validate
    
    Returns:
        tuple: (is_valid, error_message)
    
    Example:
        User Flow: ahmed@student.bahria.edu.pk ✓
    """
    if not email:
        return False, "Email is required"
    
    # Basic email format validation
    email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(email_pattern, email):
        return False, "Invalid email format"
    
    # Check email length
    if len(email) > 255:
        return False, "Email is too long (max 255 characters)"
    
    return True, None


def validate_password_strength(password):
    """
    Validate password meets security requirements
    Requirements:
    - Minimum 8 characters
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one number
    
    Args:
        password (str): Password to validate
    
    Returns:
        tuple: (is_valid, error_message)
    
    User Flow: Ahmed's password must meet these criteria
    """
    if not password:
        return False, "Password is required"
    
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one number"
    
    return True, None


def hash_password(password):
    """
    Hash password using bcrypt (12 rounds)
    
    Args:
        password (str): Plain text password
    
    Returns:
        str: Hashed password
    
    User Flow: Ahmed's password is hashed before storing
    """
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')


def verify_password(password, password_hash):
    """
    Verify password against stored hash
    
    Args:
        password (str): Plain text password to verify
        password_hash (str): Stored hashed password
    
    Returns:
        bool: True if password matches, False otherwise
    
    User Flow: Verify Ahmed's password during login
    """
    try:
        return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))
    except Exception:
        return False


def validate_registration_number(reg_number):
    """
    Validate student registration number format
    Expected format: XX-XXX-XXX-XXX (e.g., 01-131-192-036)
    
    Args:
        reg_number (str): Registration number
    
    Returns:
        tuple: (is_valid, error_message)
    
    User Flow: Ahmed's registration: 01-131-192-036
    """
    if not reg_number:
        return False, "Registration number is required"
    
    # Check format (flexible to allow different formats)
    if len(reg_number) < 5:
        return False, "Registration number is too short"
    
    if len(reg_number) > 50:
        return False, "Registration number is too long"
    
    return True, None


def validate_cgpa(cgpa):
    """
    Validate CGPA value
    Must be between 0.0 and 4.0
    
    Args:
        cgpa (float): CGPA value
    
    Returns:
        tuple: (is_valid, error_message)
    
    User Flow: Ahmed CGPA: 3.2, Sara: 3.5, Hassan: 2.9
    """
    if cgpa is None:
        return False, "CGPA is required"
    
    try:
        cgpa_float = float(cgpa)
        if cgpa_float < 0.0 or cgpa_float > 4.0:
            return False, "CGPA must be between 0.0 and 4.0"
        return True, None
    except (ValueError, TypeError):
        return False, "CGPA must be a valid number"


def validate_semester(semester):
    """
    Validate semester number
    Must be between 1 and 10
    
    Args:
        semester (int): Semester number
    
    Returns:
        tuple: (is_valid, error_message)
    
    User Flow: Ahmed semester: 7
    """
    if semester is None:
        return False, "Semester is required"
    
    try:
        sem_int = int(semester)
        if sem_int < 1 or sem_int > 10:
            return False, "Semester must be between 1 and 10"
        return True, None
    except (ValueError, TypeError):
        return False, "Semester must be a valid number"


def validate_name(name, field_name="Name"):
    """
    Validate name fields (first name, last name)
    
    Args:
        name (str): Name to validate
        field_name (str): Field name for error messages
    
    Returns:
        tuple: (is_valid, error_message)
    """
    if not name:
        return False, f"{field_name} is required"
    
    if len(name) < 2:
        return False, f"{field_name} must be at least 2 characters"
    
    if len(name) > 100:
        return False, f"{field_name} is too long (max 100 characters)"
    
    # Allow letters, spaces, hyphens, and apostrophes
    if not re.match(r"^[a-zA-Z\s\-']+$", name):
        return False, f"{field_name} contains invalid characters"
    
    return True, None
