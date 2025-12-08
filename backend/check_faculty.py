"""
Check faculty records
"""
from models.user import db, Faculty, User
from app import app

with app.app_context():
    print("=" * 60)
    print("ALL FACULTY RECORDS")
    print("=" * 60)
    
    faculty_members = Faculty.query.all()
    print(f"\n📊 Total faculty: {len(faculty_members)}\n")
    
    for faculty in faculty_members:
        print(f"Faculty ID: {faculty.faculty_id}")
        print(f"  User ID: {faculty.user_id}")
        if faculty.user:
            print(f"  Name: {faculty.user.first_name} {faculty.user.last_name}")
            print(f"  Email: {faculty.user.email}")
            print(f"  Role: {faculty.user.role}")
        print(f"  Employee ID: {faculty.employee_id}")
        print(f"  Department: {faculty.department}")
        print(f"  Designation: {faculty.designation}")
        print(f"  Current Load: {faculty.current_supervision_count}/{faculty.max_supervision_load}")
        print("-" * 60)
