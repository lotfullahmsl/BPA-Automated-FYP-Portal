"""
Create supervisor_evaluations table
20% continuous evaluation by supervisor
"""
import sys
sys.path.insert(0, '.')

from app import app
from models.user import db
from sqlalchemy import text

with app.app_context():
    # Create table
    db.session.execute(text("""
    CREATE TABLE IF NOT EXISTS supervisor_evaluations (
        evaluation_id INTEGER PRIMARY KEY AUTOINCREMENT,
        group_id INTEGER NOT NULL,
        supervisor_id INTEGER NOT NULL,
        evaluation_number INTEGER NOT NULL,
        progress_quality REAL,
        documentation REAL,
        communication REAL,
        technical_skills REAL,
        commitment REAL,
        total_marks REAL,
        comments TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        due_before VARCHAR(100),
        submitted_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (group_id) REFERENCES student_groups(group_id),
        FOREIGN KEY (supervisor_id) REFERENCES faculty(faculty_id)
    )
    """))
    
    db.session.commit()
    
    print("✓ supervisor_evaluations table created successfully")
    
    # Verify table
    result = db.session.execute(text("SELECT name FROM sqlite_master WHERE type='table' AND name='supervisor_evaluations'"))
    if result.fetchone():
        print("✓ Table verified in database")
    else:
        print("✗ Table creation failed")
