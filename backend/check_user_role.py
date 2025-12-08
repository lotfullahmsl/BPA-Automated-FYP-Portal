"""
Check user role from database
"""
from models.user import db, User
from app import create_app

app = create_app()

with app.app_context():
    # Get all users
    users = User.query.all()
    
    print("=" * 60)
    print("ALL USERS IN DATABASE")
    print("=" * 60)
    
    for user in users:
        print(f"\nUser ID: {user.user_id}")
        print(f"Email: {user.email}")
        print(f"Name: {user.first_name} {user.last_name}")
        print(f"Role: {user.role}")
        print(f"Active: {user.is_active}")
        print("-" * 60)
    
    # Check for coordinator
    coordinators = User.query.filter_by(role='coordinator').all()
    print(f"\n\nTotal Coordinators: {len(coordinators)}")
    
    if coordinators:
        print("\nCoordinator accounts:")
        for coord in coordinators:
            print(f"  - {coord.email} ({coord.first_name} {coord.last_name})")
    else:
        print("\n⚠️  NO COORDINATOR ACCOUNTS FOUND!")
        print("Run: python backend/ensure_coordinator.py")
