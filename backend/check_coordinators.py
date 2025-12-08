"""
Check coordinator accounts
"""
from models.user import User, Coordinator
from app import app

with app.app_context():
    # Get all coordinators
    coordinators = Coordinator.query.all()
    
    print(f'📊 Total coordinators: {len(coordinators)}')
    
    if len(coordinators) == 0:
        print('\n❌ NO COORDINATORS IN DATABASE!')
        print('   You need to create a coordinator account.')
    else:
        for coord in coordinators:
            user = User.query.get(coord.user_id)
            if user:
                print(f'\n👤 Coordinator:')
                print(f'   Email: {user.email}')
                print(f'   Name: {user.first_name} {user.last_name}')
                print(f'   Role: {user.role}')
                print(f'   Department: {coord.department}')
