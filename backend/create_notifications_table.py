"""
Create notifications table
"""
from app import app
from models.notification import db

with app.app_context():
    print("Creating notifications table...")
    
    # Create all tables defined in models
    db.create_all()
    
    print("✅ Notifications table created successfully!")
    print("✅ Email logs table created successfully!")
    print("✅ Audit logs table created successfully!")
