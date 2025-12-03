"""
Custom decorators for FYP Management System
Phase 0: Role-based access control

User Flow: Only students can access student routes, only coordinators can approve proposals
"""
from functools import wraps
from flask import jsonify
from flask_jwt_extended import jwt_required, get_jwt


def require_role(allowed_roles):
    """
    Decorator to restrict access based on user role
    
    Args:
        allowed_roles (list): List of roles allowed to access the endpoint
    
    Returns:
        function: Decorated function
    
    Usage:
        @app.route('/api/coordinator/dashboard')
        @jwt_required()
        @require_role(['coordinator', 'admin'])
        def coordinator_dashboard():
            pass
    
    User Flow:
        - Ahmed (student) can access student routes
        - Dr. Tamim (coordinator) can access coordinator routes
        - Dr. Amna (supervisor) can access supervisor routes
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            user_role = claims.get('role')
            
            if user_role not in allowed_roles:
                return jsonify({
                    'success': False,
                    'error': 'Access denied',
                    'message': f'This endpoint requires one of these roles: {", ".join(allowed_roles)}'
                }), 403
            
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def optional_jwt():
    """
    Decorator for endpoints that work with or without authentication
    If token is provided, it will be validated
    If no token, endpoint still works
    
    Usage:
        @app.route('/api/public/info')
        @optional_jwt()
        def public_info():
            pass
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            try:
                # Try to verify JWT if present
                from flask_jwt_extended import verify_jwt_in_request
                verify_jwt_in_request(optional=True)
            except Exception:
                # If JWT verification fails, continue without authentication
                pass
            
            return fn(*args, **kwargs)
        return wrapper
    return decorator
