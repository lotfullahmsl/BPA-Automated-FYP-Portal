"""
Ensure coordinator account exists
"""
from models.user import User, Coordinator, db
from werkzeug.security import generate_password_hash
from app import app

with app.app_context():
    # Check if coordinator exists
    coord_user = User.query.filter_by(role='coordinator').first()
    
    if coord_user:
        print(f'✅ Coordinator exists:')
        print(f'   Email: {coord_user.email}')
        print(f'   Name: {coord_user.first_name} {coord_user.last_name}')
        print(f'\n🔑 Login with this account to access Defense Management')
    else:
        print('❌ No coordinator found. Creating one...')
        
        # Create coordinator user
        coord_user = User(
            email='coordinator@bahria.edu.pk',
            password_hash=generate_password_hash('coordinator123'),
            first_name='Dr. Tamim',
            last_name='Ahmed',
            role='coordinator',
            is_active=True
        )
        db.session.add(coord_user)
        db.session.flush()
        
        # Create coordinator record
        coordinator = Coordinator(
            user_id=coord_user.user_id,
            employee_id='EMP-COORD-001',
            department='Computer Science',
            assigned_semester='Fall 2025'
        )
        db.session.add(coordinator)
        db.session.commit()
        
        print(f'✅ Coordinator created!')
        print(f'   Email: coordinator@bahria.edu.pk')
        print(f'   Password: coordinator123')
        print(f'\n🔑 Login with these credentials to access Defense Management')
