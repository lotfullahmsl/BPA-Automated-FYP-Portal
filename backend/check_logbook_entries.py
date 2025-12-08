"""
Check logbook entries in database
"""
from app import create_app
from models.user import db
from models.logbook import LogbookEntry

app = create_app()

with app.app_context():
    print("=" * 60)
    print("LOGBOOK ENTRIES CHECK")
    print("=" * 60)
    
    entries = LogbookEntry.query.all()
    
    print(f"\n📊 Total logbook entries: {len(entries)}")
    
    if entries:
        for entry in entries:
            print(f"\nEntry ID: {entry.entry_id}")
            print(f"  Group ID: {entry.group_id}")
            print(f"  Entry Date: {entry.entry_date}")
            print(f"  Status: {entry.status}")
            print(f"  Hours Worked: {entry.hours_worked}")
            print(f"  Discussion: {entry.discussion_summary[:50]}...")
            print("-" * 60)
    else:
        print("\n⚠️  No logbook entries found in database")
        print("\nTo create test entries:")
        print("1. Login as a student")
        print("2. Go to Logbook page")
        print("3. Click 'Add Entry' button")
        print("4. Fill the form and submit")
    
    print("\n" + "=" * 60)
