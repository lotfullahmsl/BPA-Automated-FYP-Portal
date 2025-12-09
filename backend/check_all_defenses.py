"""
Check all defenses in the database
"""
import mysql.connector
from datetime import datetime

# Database connection
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='fyp_management'
)

cursor = conn.cursor(dictionary=True)

print("="*80)
print("ALL DEFENSES IN DATABASE")
print("="*80)

# Get all defenses with proposal info
query = """
SELECT 
    pd.defense_id,
    pd.proposal_id,
    pd.defense_type,
    pd.defense_date,
    pd.defense_time,
    pd.location,
    pd.status,
    pd.result,
    pd.average_score,
    p.title,
    p.group_id,
    sg.group_name,
    COUNT(DISTINCT dp.panel_id) as panel_count,
    COUNT(DISTINCT de.evaluation_id) as evaluation_count
FROM proposal_defenses pd
LEFT JOIN proposals p ON pd.proposal_id = p.proposal_id
LEFT JOIN student_groups sg ON p.group_id = sg.group_id
LEFT JOIN defense_panel dp ON pd.defense_id = dp.defense_id
LEFT JOIN defense_evaluations de ON pd.defense_id = de.defense_id
GROUP BY pd.defense_id
ORDER BY p.group_id, 
    FIELD(pd.defense_type, 'proposal', 'srs', 'initial', 'midterm', 'final')
"""

cursor.execute(query)
defenses = cursor.fetchall()

if not defenses:
    print("\nNo defenses found in database!")
else:
    current_group = None
    for defense in defenses:
        if defense['group_id'] != current_group:
            current_group = defense['group_id']
            print(f"\n{'='*80}")
            print(f"GROUP {defense['group_id']}: {defense['group_name']}")
            print(f"Project: {defense['title']}")
            print(f"{'='*80}")
        
        print(f"\n  Defense ID: {defense['defense_id']}")
        print(f"  Type: {defense['defense_type'].upper()}")
        print(f"  Date: {defense['defense_date']} at {defense['defense_time']}")
        print(f"  Location: {defense['location']}")
        print(f"  Status: {defense['status']}")
        print(f"  Panel Members: {defense['panel_count']}")
        print(f"  Evaluations: {defense['evaluation_count']}")
        if defense['average_score']:
            print(f"  Score: {defense['average_score']}% ({defense['result']})")

print(f"\n{'='*80}")
print(f"TOTAL DEFENSES: {len(defenses)}")
print(f"{'='*80}")

cursor.close()
conn.close()
