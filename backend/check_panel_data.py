#!/usr/bin/env python3

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from models.defense import ProposalDefense
from models.defense_panel import DefensePanel
from models.faculty import Faculty
from app import app

with app.app_context():
    print('=== ALL DEFENSES ===')
    defenses = ProposalDefense.query.all()
    for d in defenses:
        title = d.proposal.title if d.proposal else "No title"
        print(f'Defense ID: {d.defense_id}, Title: {title}, Status: {d.status}, Date: {d.defense_date}, Time: {d.defense_time}')
    
    print('\n=== ALL PANEL ASSIGNMENTS ===')
    panels = DefensePanel.query.all()
    for p in panels:
        print(f'Panel ID: {p.panel_member_id}, Defense ID: {p.defense_id}, Faculty ID: {p.faculty_id}, Role: {p.role}, Status: {p.invitation_status}')
    
    print('\n=== ALL FACULTY ===')
    faculty = Faculty.query.all()
    for f in faculty:
        user_name = f"{f.user.first_name} {f.user.last_name}" if f.user else "No user"
        print(f'Faculty ID: {f.faculty_id}, Name: {user_name}, User ID: {f.user_id}')