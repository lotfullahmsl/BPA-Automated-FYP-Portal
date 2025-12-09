"""
Add presentation submission fields to proposal_defenses table

Run this script to add:
- presentation_file_id (FK to documents)
- presentation_submitted_at (timestamp)
"""
from models.user import db
from app import app

def add_presentation_fields():
    """Add presentation fields to proposal_defenses table"""
    with app.app_context():
        try:
            # Add columns using raw SQL
            with db.engine.connect() as conn:
                # Check if columns already exist
                result = conn.execute(db.text("""
                    SELECT column_name 
                    FROM information_schema.columns 
                    WHERE table_name='proposal_defenses' 
                    AND column_name IN ('presentation_file_id', 'presentation_submitted_at')
                """))
                
                existing_columns = [row[0] for row in result]
                
                if 'presentation_file_id' not in existing_columns:
                    print("Adding presentation_file_id column...")
                    conn.execute(db.text("""
                        ALTER TABLE proposal_defenses 
                        ADD COLUMN presentation_file_id INTEGER REFERENCES documents(document_id)
                    """))
                    conn.commit()
                    print("✓ Added presentation_file_id column")
                else:
                    print("✓ presentation_file_id column already exists")
                
                if 'presentation_submitted_at' not in existing_columns:
                    print("Adding presentation_submitted_at column...")
                    conn.execute(db.text("""
                        ALTER TABLE proposal_defenses 
                        ADD COLUMN presentation_submitted_at TIMESTAMP
                    """))
                    conn.commit()
                    print("✓ Added presentation_submitted_at column")
                else:
                    print("✓ presentation_submitted_at column already exists")
            
            print("\n✅ Database migration completed successfully!")
            
        except Exception as e:
            print(f"\n❌ Error during migration: {str(e)}")
            raise

if __name__ == '__main__':
    print("Starting database migration...")
    print("Adding presentation submission fields to proposal_defenses table\n")
    add_presentation_fields()
