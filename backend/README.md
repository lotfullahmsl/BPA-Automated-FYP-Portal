# FYP Management System - Backend

## Setup Instructions

### 1. Create Virtual Environment
```bash
python -m venv venv
```

### 2. Activate Virtual Environment
**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure Environment
- Edit `.env` file with your database credentials
- Database password is already set

### 5. Initialize Database
```bash
python init_db.py
```

### 6. Run Application
```bash
python app.py
```

The server will start at `http://localhost:5000`

---

## Project Structure

```
backend/
├── app.py                      # Main Flask application
├── config.py                   # Configuration settings
├── init_db.py                  # Database initialization
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables (configured)
├── .gitignore                  # Git ignore rules
│
├── models/                     # Database models
│   ├── __init__.py
│   ├── user.py                # Phase 0: Users, Students, Faculty
│   ├── proposal.py            # Phase 1-2: Proposals, Evaluations
│   ├── defense.py             # Phase 3, 8: Defenses, Scores
│   ├── supervision.py         # Phase 4, 6, 7: Supervision, Logbook
│   ├── document.py            # Phase 1, 5: Documents, Plagiarism
│   ├── notification.py        # All Phases: Notifications
│   └── grade.py               # Phase 9: Final Grades
│
├── routes/                     # API endpoints
│   ├── __init__.py
│   ├── auth_routes.py         # Phase 0: Authentication
│   ├── student_routes.py      # Student APIs
│   ├── supervisor_routes.py   # Supervisor APIs
│   ├── coordinator_routes.py  # Coordinator APIs
│   ├── proposal_routes.py     # Phase 1-2: Proposals
│   ├── defense_routes.py      # Phase 3, 8: Defenses
│   ├── document_routes.py     # Phase 1, 5: Documents
│   └── logbook_routes.py      # Phase 6: Logbook
│
├── services/                   # Business logic
│   ├── __init__.py
│   ├── auth_service.py        # Phase 0: JWT, Password hashing
│   ├── proposal_service.py    # Phase 1-2: Proposal logic
│   ├── defense_service.py     # Phase 3, 8: Defense logic
│   ├── turnitin_service.py    # Phase 1, 5: Plagiarism
│   ├── github_service.py      # Phase 7: GitHub integration
│   └── email_service.py       # All Phases: Email notifications
│
├── utils/                      # Helper functions
│   ├── __init__.py
│   ├── validators.py          # Input validation
│   ├── decorators.py          # Role-based access control
│   └── file_handler.py        # File upload handling
│
└── uploads/                    # File storage
    └── documents/              # Uploaded documents
```

---

## Development Phases

### ✅ Phase 0: Authentication & User Management (START HERE)
- User registration and login
- JWT token authentication
- Role-based access control
- Group formation

### Phase 1: Proposal Submission & Plagiarism
- Proposal submission with draft mode
- PDF upload and validation
- Turnitin plagiarism detection

### Phase 2: Panel Assignment & Evaluation
- Panel member assignment
- Evaluation scoring (0-100)
- Average score calculation

### Phase 3: Defense Scheduling
- Calendar-based scheduling
- Conflict detection
- ICS file generation

### Phase 4: Supervisor Allocation
- Auto-assignment algorithm
- Match score calculation (92%)
- Load balancing

### Phase 5: SRS Development
- Document versioning
- Supervisor approval

### Phase 6: Logbook Management
- Meeting documentation
- Digital signatures
- Supervisor verification

### Phase 7: Progress Tracking & GitHub
- Milestone tracking
- GitHub commit analysis
- Progress percentage

### Phase 8: Defense Sessions
- Initial, Midterm, Final defenses
- Weighted scoring (external 40%)

### Phase 9: Final Grading
- Grade compilation
- Certificate generation
- QR code verification

---

## Database Configuration

**Database:** MySQL 8.0+  
**Host:** localhost  
**Port:** 3306  
**Database Name:** fyp_management  
**Username:** root  
**Password:** Muslimwal@2004 (configured in .env)

---

## API Base URL

```
http://localhost:5000/api
```

---

## Next Steps

1. ✅ Virtual environment setup
2. ✅ Install dependencies
3. ✅ Configure .env (DONE)
4. 🔄 Start with Phase 0 implementation
5. 🔄 Create database tables
6. 🔄 Implement authentication APIs

---

## Reference Documents

- `Backend_Implementation_Guide.md` - Complete technical guide
- `Backend_Phase_Summary.md` - Quick phase reference
- `FYP_Complete_User_Flow_Story.md` - User flow scenarios

---

**Ready to start Phase 0!** 🚀
