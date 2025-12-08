"""
Create logbook_entries table
Run: python create_logbook_table.py
"""
import mysql.connector
from config import Config

def create_logbook_table():
    """Create logbook_entries table"""
    try:
        # Connect to database
        conn = mysql.connector.connect(
            host=Config.DB_HOST,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME
        )
        cursor = conn.cursor()
        
        print("Creating logbook_entries table...")
        
        # Create logbook_entries table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS logbook_entries (
                entry_id INT PRIMARY KEY AUTO_INCREMENT,
                group_id INT NOT NULL,
                meeting_id INT NULL,
                entry_date DATE NOT NULL,
                discussion_summary TEXT NOT NULL,
                tasks_completed TEXT NOT NULL,
                next_steps TEXT NOT NULL,
                hours_worked INT NOT NULL,
                status VARCHAR(50) DEFAULT 'pending',
                supervisor_feedback TEXT NULL,
                supervisor_signature VARCHAR(255) NULL,
                rating INT NULL,
                verified_at DATETIME NULL,
                verified_by INT NULL,
                created_by INT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (meeting_id) REFERENCES meetings(meeting_id),
                FOREIGN KEY (verified_by) REFERENCES faculty(faculty_id),
                FOREIGN KEY (created_by) REFERENCES users(user_id)
            )
        """)
        
        conn.commit()
        print("✅ logbook_entries table created successfully!")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == '__main__':
    create_logbook_table()
