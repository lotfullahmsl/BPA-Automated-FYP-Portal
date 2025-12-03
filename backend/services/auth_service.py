"""
Authentication service for FYP Management System
Phase 0: JWT token generation and management

User Flow: Ahmed logs in and receives JWT token (24-hour expiry)
"""
from flask_jwt_extended import create_access_token, get_jwt_identity, get_jwt
from datetime import timedelta, datetime


def generate_token(user_id, role, email):
    """
    Generate JWT access token for authenticated user
    Token expires in 24 hours
    
    Args:
        user_id (int): User's database ID
        role (str): User's role (student, supervisor, coordinator, etc.)
        email (str): User's email
    
    Returns:
        str: JWT access token
    
    User Flow: Ahmed logs in → receives token valid for 24 hours
    """
    additional_claims = {
        'role': role,
        'email': email
    }
    
    access_token = create_access_token(
        identity=str(user_id),  # Convert to string for JWT compatibility
        additional_claims=additional_claims,
        expires_delta=timedelta(hours=24)
    )
    
    return access_token


def get_current_user_id():
    """
    Get current user ID from JWT token
    
    Returns:
        int: User ID from token
    """
    return get_jwt_identity()


def get_current_user_role():
    """
    Get current user role from JWT token
    
    Returns:
        str: User role from token
    """
    claims = get_jwt()
    return claims.get('role', None)


def get_current_user_email():
    """
    Get current user email from JWT token
    
    Returns:
        str: User email from token
    """
    claims = get_jwt()
    return claims.get('email', None)


def verify_token_role(required_roles):
    """
    Verify if current user's role is in required roles
    
    Args:
        required_roles (list): List of allowed roles
    
    Returns:
        bool: True if user has required role, False otherwise
    """
    current_role = get_current_user_role()
    return current_role in required_roles if current_role else False
