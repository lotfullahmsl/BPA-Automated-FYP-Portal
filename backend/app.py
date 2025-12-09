"""
Main Flask Application for FYP Management System
Phase 0: Authentication & User Management

User Flow: Ahmed, Sara, Hassan register and login
"""
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import config
from models.user import db
import os



def create_app(config_name='development'):
    """
    Application factory pattern
    Creates and configures the Flask application
    
    Args:
        config_name (str): Configuration name (development, production, testing)
    
    Returns:
        Flask: Configured Flask application
    """
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Ensure JWT_SECRET_KEY is set properly
    if not app.config.get('JWT_SECRET_KEY'):
        app.config['JWT_SECRET_KEY'] = app.config['SECRET_KEY']
    
    # Initialize extensions
    db.init_app(app)
    jwt = JWTManager(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Initialize email
    from services.email_service import mail
    mail.init_app(app)
    
    # Create upload folders if they don't exist
    upload_folder = app.config['UPLOAD_FOLDER']
    if not os.path.exists(upload_folder):
        os.makedirs(upload_folder)
    
    documents_folder = os.path.join(upload_folder, 'documents')
    if not os.path.exists(documents_folder):
        os.makedirs(documents_folder)
    
    # Register blueprints
    from routes.auth_routes import bp as auth_bp
    from routes.student_routes import bp as student_bp
    from routes.proposal_routes import bp as proposal_bp
    from routes.document_routes import bp as document_bp
    from routes.coordinator_routes import bp as coordinator_bp
    from routes.evaluation_routes import bp as evaluation_bp
    from routes.defense_routes import bp as defense_bp
    from routes.supervisor_routes import bp as supervisor_bp
    from routes.supervisor_evaluation_routes import bp as supervisor_eval_bp
    from routes.milestone_routes import bp as milestone_bp
    from routes.progress_routes import bp as progress_bp
    from routes.meeting_routes import bp as meeting_bp
    from routes.grade_routes import bp as grade_bp
    from routes.partner_routes import partner_bp
    from routes.notification_routes import bp as notification_bp
    from routes.logbook_routes import bp as logbook_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(student_bp, url_prefix='/api/students')
    app.register_blueprint(proposal_bp, url_prefix='/api/proposals')
    app.register_blueprint(document_bp, url_prefix='/api/documents')
    app.register_blueprint(coordinator_bp, url_prefix='/api/coordinator')
    app.register_blueprint(evaluation_bp, url_prefix='/api/evaluations')
    app.register_blueprint(defense_bp, url_prefix='/api/defenses')
    app.register_blueprint(supervisor_bp, url_prefix='/api/supervision')
    app.register_blueprint(supervisor_eval_bp, url_prefix='/api/supervisor-evaluations')
    app.register_blueprint(milestone_bp, url_prefix='/api/milestones')
    app.register_blueprint(progress_bp, url_prefix='/api/progress')
    app.register_blueprint(meeting_bp, url_prefix='/api/meetings')
    app.register_blueprint(grade_bp, url_prefix='/api/grades')
    app.register_blueprint(partner_bp, url_prefix='/api/partners')
    app.register_blueprint(notification_bp, url_prefix='/api/notifications')
    app.register_blueprint(logbook_bp, url_prefix='/api/logbook')
    
    # JWT error handlers
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            'success': False,
            'error': 'Token has expired',
            'message': 'Please login again'
        }), 401
    
    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({
            'success': False,
            'error': 'Invalid token',
            'message': 'Token verification failed'
        }), 401
    
    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({
            'success': False,
            'error': 'Authorization required',
            'message': 'Request does not contain an access token'
        }), 401
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'success': False,
            'error': 'Resource not found',
            'message': 'The requested URL was not found on the server'
        }), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': 'Internal server error',
            'message': 'An unexpected error occurred'
        }), 500
    
    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({
            'success': False,
            'error': 'Method not allowed',
            'message': 'The method is not allowed for the requested URL'
        }), 405
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        """Health check endpoint"""
        return jsonify({
            'success': True,
            'message': 'FYP Management System API is running',
            'version': '1.0.0',
            'phases': {
                'phase_0': 'Authentication & User Management ✅',
                'phase_1': 'Proposal Submission & Plagiarism ✅',
                'phase_2': 'Panel Assignment & Evaluation ✅',
                'phase_3': 'Supervisor Assignment & Progress Monitoring ✅'
            }
        }), 200
    
    # Root endpoint
    @app.route('/', methods=['GET'])
    def root():
        """Root endpoint"""
        return jsonify({
            'success': True,
            'message': 'Welcome to FYP Management System API',
            'version': '1.0.0',
            'documentation': '/api/health',
            'endpoints': {
                'auth': {
                    'register': 'POST /api/auth/register',
                    'login': 'POST /api/auth/login',
                    'verify': 'GET /api/auth/verify',
                    'change_password': 'POST /api/auth/change-password'
                },
                'students': {
                    'register_fyp': 'POST /api/students/register-fyp',
                    'invite': 'POST /api/students/groups/invite',
                    'join': 'POST /api/students/groups/join',
                    'group_info': 'GET /api/students/groups/:id'
                },
                'proposals': {
                    'create': 'POST /api/proposals',
                    'get': 'GET /api/proposals/:id',
                    'get_by_group': 'GET /api/proposals/group/:id',
                    'list_all': 'GET /api/proposals'
                },
                'documents': {
                    'upload': 'POST /api/documents/upload',
                    'get': 'GET /api/documents/:id',
                    'download': 'GET /api/documents/:id/download',
                    'list_by_group': 'GET /api/documents/group/:id'
                }
            }
        }), 200
    
    return app


# Create application instance
app = create_app(os.getenv('FLASK_ENV', 'development'))


if __name__ == '__main__':
    # Run application
    print("=" * 60)
    print("FYP MANAGEMENT SYSTEM - BACKEND")
    print("=" * 60)
    print("✅ Phase 0: Authentication & User Management")
    print("✅ Phase 1: Proposal Submission & Plagiarism")
    print("Server starting on http://localhost:5000")
    print("=" * 60)
    
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=app.config['DEBUG']
    )
