# FYP MANAGEMENT SYSTEM - BACKEND IMPLEMENTATION GUIDE

**Version:** 1.0  
**Technology Stack:** Python Flask + MySQL  
**Date:** December 3, 2025

---

## PHASE OVERVIEW - COMPLETE FYP JOURNEY

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    FYP MANAGEMENT SYSTEM - 9 PHASES                      │
│                  (Matches FYP_Complete_User_Flow_Story.md)               │
└─────────────────────────────────────────────────────────────────────────┘

PHASE 0: AUTHENTICATION & USER MANAGEMENT
├─ Chapter 1: Student Registration (Ahmed, Sara, Hassan)
├─ Eligibility Check (CGPA >= 2.5, Semester >= 7)
└─ Group Formation (GRP-2025-001)

PHASE 1: PROPOSAL SUBMISSION & PLAGIARISM
├─ Chapter 2: Proposal Writing & Submission
├─ "AI-Powered Disease Diagnosis System"
├─ PDF Upload (8.5 MB)
└─ Turnitin Check (18% similarity)

PHASE 2: PANEL ASSIGNMENT & EVALUATION
├─ Chapter 3: Dr. Tamim assigns panel
├─ Chapter 4: Faculty evaluations
│   ├─ Dr. Ayesha: 88/100
│   ├─ Dr. Bilal: 85/100
│   └─ Dr. Fatima: 90/100
└─ Average: 87.67/100

PHASE 3: PROPOSAL DEFENSE SCHEDULING
├─ Chapter 5: Proposal Approved
├─ Defense: Oct 25, 2025, 10:00 AM, Room D-205
├─ Chapter 6: Defense Day
└─ Result: 87/100 → PASS

PHASE 4: SUPERVISOR ALLOCATION
├─ Chapter 7: Auto-assignment Algorithm
├─ Dr. Amna Tariq assigned (92% match)
└─ Email notifications sent

PHASE 5: SRS DEVELOPMENT
├─ Chapter 8: First meeting (Nov 1st)
├─ SRS document submission
└─ Version control & approval

PHASE 6: DEVELOPMENT & LOGBOOK MANAGEMENT
├─ Chapter 8-10: Regular meetings (every Tuesday)
├─ Digital logbook entries
├─ Supervisor verification
└─ 10+ meetings documented

PHASE 7: PROGRESS TRACKING & GITHUB
├─ Chapter 10: GitHub repository tracking
├─ Commit analysis (Ahmed, Sara, Hassan)
├─ Milestone tracking
└─ Progress: 65% → 85% → 100%

PHASE 8: DEFENSE SESSIONS
├─ Chapter 11: Initial Defense (Jan 2026)
├─ Chapter 12: Midterm Defense (Mar 2026)
└─ Chapter 14: Final Defense (May 2026)
    └─ External Examiner (40% weight)

PHASE 9: FINAL GRADING & COMPLETION
├─ Chapter 15: Grade Compilation (June 2026)
├─ Ahmed: 85.3/100 → Grade A
├─ Certificate Generation
└─ FYP Completed! 🎓
```

---

## TABLE OF CONTENTS

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Database Setup](#database-setup)
4. [Phase 0: Authentication & User Management](#phase-0)
5. [Phase 1: Proposal Submission & Plagiarism](#phase-1)
6. [Phase 2: Panel Assignment & Evaluation](#phase-2)
7. [Phase 3: Proposal Defense Scheduling](#phase-3)
8. [Phase 4: Supervisor Allocation](#phase-4)
9. [Phase 5: SRS Development](#phase-5)
10. [Phase 6: Development & Logbook Management](#phase-6)
11. [Phase 7: Progress Tracking & GitHub Integration](#phase-7)
12. [Phase 8: Defense Sessions (Initial, Midterm, Final)](#phase-8)
13. [Phase 9: Final Grading & Completion](#phase-9)

---

## OVERVIEW

This document provides a complete phase-wise backend implementation guide for the FYP Management System. Each phase includes:
- Database tables required
- API endpoints with request/response
- Business logic implementation
- Validation rules
- Email notifications

The backend is built with Python Flask and MySQL, designed to support the React.js frontend.

---

## TECHNOLOGY STACK

### Core Technologies
- **Python 3.9+** - Programming language
- **Flask 2.3+** - Web framework
- **MySQL 8.0+** - Relational database
- **SQLAlchemy** - ORM for database operations

### Key Libraries
- **Flask-JWT-Extended** - JWT authentication
- **Flask-CORS** - Cross-origin resource sharing
- **Flask-Mail** - Email notifications
- **Bcrypt** - Password hashing
- **Werkzeug** - File upload handling
- **PyMySQL** - MySQL connector
- **Marshmallow** - Object serialization
- **APScheduler** - Background task scheduling
- **Requests** - External API calls (Turnitin, GitHub)

### Project Structure
```
fyp_backend/
├── app.py                      # Main Flask application
├── config.py                   # Configuration settings
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables
├── models/                     # Database models
│   ├── user.py
│   ├── proposal.py
│   ├── defense.py
│   ├── supervision.py
│   └── document.py
├── routes/                     # API endpoints
│   ├── auth_routes.py
│   ├── student_routes.py
│   ├── supervisor_routes.py
│   ├── coordinator_routes.py
│   └── defense_routes.py
├── services/                   # Business logic
│   ├── auth_service.py
│   ├── proposal_service.py
│   ├── turnitin_service.py
│   ├── github_service.py
│   └── email_service.py
└── utils/                      # Helper functions
    ├── validators.py
    ├── decorators.py
    └── file_handler.py
```

---

## DATABASE SETUP

### Environment Configuration (.env)
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=fyp_management
DB_USER=root
DB_PASSWORD=your_password

# JWT
JWT_SECRET_KEY=your_secret_key_here
JWT_ACCESS_TOKEN_EXPIRES=86400  # 24 hours

# Email
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
MAIL_USE_TLS=True

# External APIs
TURNITIN_API_KEY=your_turnitin_key
TURNITIN_API_URL=https://api.turnitin.com/v1
GITHUB_API_TOKEN=your_github_token

# File Upload
UPLOAD_FOLDER=./uploads
MAX_FILE_SIZE=10485760  # 10MB
```

### Database Initialization Script
```sql
CREATE DATABASE fyp_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fyp_management;
```

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 0: AUTHENTICATION & USER MANAGEMENT
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 1 - Student Registration & Eligibility Check
# ═══════════════════════════════════════════════════════════════════

## Overview
This phase handles user registration, login, authentication, and role-based access control. It establishes the foundation for all other phases.

**Corresponds to User Flow:**
- Chapter 1: Student Registration (Ahmed, Sara, Hassan register)
- Eligibility verification (CGPA >= 2.5, Semester >= 7)
- Group formation (max 3 students per group)

---

## Database Tables

### Table 1: users
**Purpose:** Core user authentication and profile information

```sql
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('student', 'supervisor', 'coordinator', 'panel_member', 'admin') NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB;
```

**Key Fields:**
- `password_hash`: Bcrypt hashed password (never store plain text)
- `role`: Determines access permissions
- `is_active`: For account suspension/deactivation
- `last_login`: Track user activity

---

### Table 2: students
**Purpose:** Student-specific information and FYP eligibility

```sql
CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    registration_number VARCHAR(50) NOT NULL UNIQUE,
    program VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    cgpa DECIMAL(3,2),
    is_eligible_fyp BOOLEAN DEFAULT FALSE,
    registration_status ENUM('not_registered', 'registered', 'in_progress', 'completed') DEFAULT 'not_registered',
    group_id INT,
    github_username VARCHAR(100),
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_registration (registration_number),
    INDEX idx_group (group_id)
) ENGINE=InnoDB;
```

**Key Fields:**
- `is_eligible_fyp`: TRUE if CGPA >= 2.5 AND semester >= 7
- `registration_status`: Tracks FYP journey stage
- `group_id`: Links students working together (max 3 per group)

---

### Table 3: faculty
**Purpose:** Faculty member information and supervision capacity

```sql
CREATE TABLE faculty (
    faculty_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    designation VARCHAR(100),
    department VARCHAR(100),
    expertise_areas JSON,
    is_available_supervisor BOOLEAN DEFAULT TRUE,
    max_supervision_load INT DEFAULT 5,
    current_supervision_count INT DEFAULT 0,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_employee (employee_id)
) ENGINE=InnoDB;
```

**Key Fields:**
- `expertise_areas`: JSON array e.g. `["Machine Learning", "Web Development", "IoT"]`
- `max_supervision_load`: Maximum groups they can supervise (default 5)
- `current_supervision_count`: Auto-incremented when assigned groups

---

### Table 4: coordinators
**Purpose:** FYP coordinator information

```sql
CREATE TABLE coordinators (
    coordinator_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    department VARCHAR(100),
    assigned_semester VARCHAR(20),
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;
```

---

## API Endpoints

### 1. POST /api/auth/register
**Purpose:** Register new user account

**Request Body:**
```json
{
    "email": "student@bahria.edu.pk",
    "password": "SecurePass123",
    "first_name": "Muhammad",
    "last_name": "Shawkat",
    "role": "student",
    "registration_number": "01-111-191-001",
    "program": "BS Software Engineering",
    "semester": 7,
    "cgpa": 3.2
}
```

**Business Logic:**
1. Validate email format and uniqueness
2. Check password strength (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
3. Hash password using bcrypt (12 rounds)
4. Create record in `users` table
5. Create record in `students` table (if role=student) or `faculty` table (if role=faculty)
6. Check eligibility: if CGPA >= 2.5 AND semester >= 7, set `is_eligible_fyp = TRUE`
7. Return success message

**Response (Success):**
```json
{
    "success": true,
    "message": "Registration successful",
    "user_id": 123
}
```

**Response (Error):**
```json
{
    "success": false,
    "error": "Email already exists"
}
```

**Validation Rules:**
- Email must be unique
- Password: min 8 chars, 1 uppercase, 1 lowercase, 1 number
- Registration number must be unique (for students)
- CGPA must be between 0.0 and 4.0

---

### 2. POST /api/auth/login
**Purpose:** Authenticate user and generate JWT token

**Request Body:**
```json
{
    "email": "student@bahria.edu.pk",
    "password": "SecurePass123"
}
```

**Business Logic:**
1. Query `users` table by email
2. Verify password using `bcrypt.checkpw()`
3. If valid, generate JWT token with 24-hour expiry
4. Update `last_login` timestamp in database
5. Return token and user data

**Response (Success):**
```json
{
    "success": true,
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "user": {
        "user_id": 123,
        "email": "student@bahria.edu.pk",
        "name": "Muhammad Shawkat",
        "role": "student"
    }
}
```

**JWT Token Structure:**
```json
{
    "identity": 123,
    "role": "student",
    "exp": 1733356800
}
```

---

### 3. GET /api/auth/verify
**Purpose:** Verify JWT token validity

**Headers:**
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

**Response:**
```json
{
    "success": true,
    "user_id": 123,
    "role": "student"
}
```

---

### 4. POST /api/auth/change-password
**Purpose:** Change user password

**Request Body:**
```json
{
    "user_id": 123,
    "old_password": "OldPass123",
    "new_password": "NewPass456"
}
```

**Business Logic:**
1. Verify old password
2. Validate new password strength
3. Hash new password
4. Update `password_hash` in database
5. Send email notification

---

## Implementation Code

### Password Hashing (utils/validators.py)
```python
import bcrypt
import re

def hash_password(password):
    """Hash password using bcrypt"""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def verify_password(password, password_hash):
    """Verify password against hash"""
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))

def validate_password_strength(password):
    """Validate password meets requirements"""
    if len(password) < 8:
        return False, "Password must be at least 8 characters"
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    if not re.search(r'[a-z]', password):
        return False, "Password must contain at least one lowercase letter"
    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one number"
    return True, "Password is valid"
```

---

### JWT Token Generation (services/auth_service.py)
```python
from flask_jwt_extended import create_access_token
from datetime import timedelta

def generate_token(user_id, role):
    """Generate JWT token with user info"""
    token = create_access_token(
        identity=user_id,
        additional_claims={"role": role},
        expires_delta=timedelta(hours=24)
    )
    return token
```

### Role-Based Access Control (utils/decorators.py)
```python
from flask_jwt_extended import jwt_required, get_jwt
from functools import wraps
from flask import jsonify

def require_role(allowed_roles):
    """Decorator to restrict access by role"""
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            user_role = claims.get('role')
            if user_role not in allowed_roles:
                return jsonify({"error": "Access denied"}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator

# Usage example:
# @app.route('/api/coordinator/dashboard')
# @require_role(['coordinator', 'admin'])
# def coordinator_dashboard():
#     pass
```

---

## Email Notifications

### Welcome Email (After Registration)
**To:** New user  
**Subject:** Welcome to FYP Management System  
**Content:**
- Welcome message
- Login credentials reminder
- Next steps based on role
- Support contact information

---

## Testing Checklist

- [ ] User can register with valid data
- [ ] Duplicate email is rejected
- [ ] Weak passwords are rejected
- [ ] User can login with correct credentials
- [ ] Wrong password is rejected
- [ ] JWT token is generated correctly
- [ ] Token expires after 24 hours
- [ ] Role-based access control works
- [ ] Password change works correctly
- [ ] Student eligibility is calculated correctly (CGPA >= 2.5, semester >= 7)

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 1: PROPOSAL SUBMISSION & PLAGIARISM DETECTION
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 2 - The Proposal (Crafting an Idea)
# ═══════════════════════════════════════════════════════════════════

## Overview
Students submit FYP proposals with documents. System performs automatic plagiarism detection using Turnitin API.

**Corresponds to User Flow:**
- Chapter 2: Ahmed's group writes proposal "AI-Powered Disease Diagnosis System"
- Draft mode with auto-save every 30 seconds
- PDF upload with validation (max 10MB)
- Automatic plagiarism check via Turnitin (18% similarity score)
- Notification to coordinator when submitted

---

## Database Tables

### Table 5: proposals
**Purpose:** FYP proposal submissions and status tracking

```sql
CREATE TABLE proposals (
    proposal_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    title VARCHAR(500) NOT NULL,
    problem_statement TEXT NOT NULL,
    objectives TEXT NOT NULL,
    methodology TEXT NOT NULL,
    expected_outcomes TEXT,
    domain VARCHAR(100),
    status ENUM('draft', 'submitted', 'under_review', 'approved', 'rejected', 'revision_required') DEFAULT 'draft',
    submission_date DATETIME,
    approval_date DATETIME,
    approved_by INT,
    rejection_reason TEXT,
    revision_count INT DEFAULT 0,
    deadline DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (approved_by) REFERENCES users(user_id),
    INDEX idx_group (group_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;
```

**Key Fields:**
- `status`: Tracks proposal lifecycle
- `revision_count`: Max 2 revisions allowed
- `deadline`: submission_date + 30 days
- `domain`: Used for supervisor matching

---

### Table 6: documents
**Purpose:** File uploads (proposals, SRS, thesis)

```sql
CREATE TABLE documents (
    document_id INT AUTO_INCREMENT PRIMARY KEY,
    uploaded_by INT NOT NULL,
    group_id INT NOT NULL,
    document_type ENUM('proposal', 'srs', 'thesis', 'presentation', 'other') NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INT NOT NULL,
    file_checksum VARCHAR(64),
    version INT DEFAULT 1,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (uploaded_by) REFERENCES users(user_id),
    INDEX idx_group_type (group_id, document_type)
) ENGINE=InnoDB;
```

**Key Fields:**
- `file_checksum`: MD5 hash to verify file integrity
- `version`: Track document revisions
- `file_path`: Stored as `/uploads/documents/{group_id}/{filename}`

---

### Table 7: plagiarism_reports
**Purpose:** Turnitin plagiarism check results

```sql
CREATE TABLE plagiarism_reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    document_id INT NOT NULL UNIQUE,
    turnitin_id VARCHAR(255),
    similarity_score DECIMAL(5,2),
    report_url VARCHAR(500),
    status ENUM('processing', 'completed', 'failed') DEFAULT 'processing',
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    
    FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
    INDEX idx_status (status)
) ENGINE=InnoDB;
```

**Key Fields:**
- `similarity_score`: Percentage (0-100)
- `turnitin_id`: External service reference
- Alert coordinator if `similarity_score > 25%`

---

## API Endpoints

### 1. POST /api/students/register-fyp
**Purpose:** Register student for FYP

**Request Body:**
```json
{
    "student_id": 123
}
```

**Business Logic:**
1. Check `students.is_eligible_fyp = TRUE`
2. Check CGPA >= 2.5
3. Check semester >= 7
4. Update `registration_status = 'registered'`
5. Generate unique `group_id`
6. Send confirmation email

**Response:**
```json
{
    "success": true,
    "message": "Successfully registered for FYP",
    "group_id": 45
}
```

---

### 2. POST /api/groups/invite
**Purpose:** Invite students to join group

**Request Body:**
```json
{
    "group_id": 45,
    "invitee_email": "partner@bahria.edu.pk"
}
```

**Business Logic:**
1. Verify group has < 3 members
2. Check invitee is eligible
3. Check invitee not in another group
4. Generate invitation code
5. Send email with invitation link

**Validation:**
- Max 3 students per group
- All members must be eligible

---

### 3. POST /api/proposals
**Purpose:** Create or update proposal

**Request Body:**
```json
{
    "group_id": 45,
    "title": "AI-Based Medical Diagnosis System",
    "problem_statement": "Current medical diagnosis systems lack accuracy...",
    "objectives": "1. Develop ML model\n2. Create web interface\n3. Integrate with hospital systems",
    "methodology": "We will use CNN for image classification...",
    "expected_outcomes": "95% accuracy in disease detection",
    "domain": "Machine Learning",
    "status": "draft"
}
```

**Business Logic:**
1. Validate all required fields
2. Check title length (10-500 chars)
3. Check problem_statement length (min 100 chars)
4. Check objectives length (min 50 chars)
5. Check methodology length (min 100 chars)
6. If status='submitted':
   - Set `submission_date = NOW()`
   - Set `deadline = submission_date + 30 days`
   - Notify coordinator
7. Create/update record in `proposals` table

**Response:**
```json
{
    "success": true,
    "proposal_id": 78,
    "message": "Proposal saved as draft"
}
```

**Validation Rules:**
- Title: 10-500 characters
- Problem statement: min 100 characters
- Objectives: min 50 characters
- Methodology: min 100 characters
- Domain: required for supervisor matching

---

### 4. POST /api/documents/upload
**Purpose:** Upload proposal PDF document

**Request (Multipart Form Data):**
- `file`: PDF file (max 10MB)
- `document_type`: "proposal"
- `group_id`: 45
- `uploaded_by`: 123

**Business Logic:**
1. Validate file type (must be PDF)
2. Validate file size (max 10MB)
3. Generate unique filename: `proposal_{group_id}_{timestamp}.pdf`
4. Create directory: `/uploads/documents/{group_id}/`
5. Save file to disk
6. Calculate MD5 checksum
7. Create record in `documents` table
8. Trigger plagiarism check (background task)

**Response:**
```json
{
    "success": true,
    "document_id": 234,
    "file_path": "/uploads/documents/45/proposal_45_1733356800.pdf"
}
```

**File Storage Structure:**
```
uploads/
└── documents/
    └── 45/                    # group_id
        ├── proposal_45_1733356800.pdf
        ├── srs_45_1733456800.pdf
        └── thesis_45_1733556800.pdf
```

---

### 5. POST /api/turnitin/check (Background Task)
**Purpose:** Check document for plagiarism using Turnitin API

**Triggered By:** Document upload (automatic)

**Business Logic:**
1. Get document from `documents` table
2. Read PDF file from storage
3. Submit to Turnitin API:
   ```python
   POST https://api.turnitin.com/v1/submissions
   Headers: {
       "Authorization": "Bearer {TURNITIN_API_KEY}",
       "Content-Type": "application/json"
   }
   Body: {
       "owner": "group_45",
       "title": "AI Medical Diagnosis Proposal",
       "submitter": "student@bahria.edu.pk",
       "file": "base64_encoded_pdf"
   }
   ```
4. Receive `turnitin_id` from API
5. Create record in `plagiarism_reports` with `status='processing'`
6. Poll Turnitin API every 60 seconds:
   ```python
   GET https://api.turnitin.com/v1/submissions/{turnitin_id}/similarity
   ```
7. When completed:
   - Update `similarity_score`
   - Update `report_url`
   - Update `status='completed'`
   - Update `completed_at = NOW()`
8. If `similarity_score > 25%`:
   - Send alert to coordinator

**Polling Implementation (APScheduler):**
```python
from apscheduler.schedulers.background import BackgroundScheduler

def check_plagiarism_status(report_id):
    report = PlagiarismReport.query.get(report_id)
    if report.status != 'processing':
        return
    
    # Call Turnitin API
    response = requests.get(
        f"{TURNITIN_API_URL}/submissions/{report.turnitin_id}/similarity",
        headers={"Authorization": f"Bearer {TURNITIN_API_KEY}"}
    )
    
    if response.status_code == 200:
        data = response.json()
        if data['status'] == 'complete':
            report.similarity_score = data['similarity_score']
            report.report_url = data['report_url']
            report.status = 'completed'
            report.completed_at = datetime.now()
            db.session.commit()
            
            # Alert if high similarity
            if report.similarity_score > 25:
                send_plagiarism_alert(report)

scheduler = BackgroundScheduler()
scheduler.add_job(check_plagiarism_status, 'interval', seconds=60, args=[report_id])
scheduler.start()
```

---

### 6. GET /api/proposals/:id
**Purpose:** Get proposal details

**Response:**
```json
{
    "success": true,
    "proposal": {
        "proposal_id": 78,
        "group_id": 45,
        "title": "AI-Based Medical Diagnosis System",
        "problem_statement": "...",
        "status": "submitted",
        "submission_date": "2025-12-01T10:00:00",
        "deadline": "2025-12-31",
        "plagiarism_score": 18.5,
        "document_url": "/api/documents/234/download"
    }
}
```

---

## Implementation Code

### File Upload Handler (utils/file_handler.py)
```python
import os
import hashlib
from werkzeug.utils import secure_filename
from flask import current_app

ALLOWED_EXTENSIONS = {'pdf'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def calculate_checksum(file_path):
    """Calculate MD5 checksum of file"""
    md5_hash = hashlib.md5()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            md5_hash.update(chunk)
    return md5_hash.hexdigest()

def handle_file_upload(file, document_type, group_id, uploaded_by):
    """Handle file upload with validation"""
    # Validate file type
    if not allowed_file(file.filename):
        return None, "Only PDF files are allowed"
    
    # Validate file size
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    if file_size > MAX_FILE_SIZE:
        return None, "File size exceeds 10MB limit"
    
    # Generate unique filename
    timestamp = int(time.time())
    filename = f"{document_type}_{group_id}_{timestamp}.pdf"
    
    # Create directory if not exists
    upload_dir = os.path.join(current_app.config['UPLOAD_FOLDER'], 'documents', str(group_id))
    os.makedirs(upload_dir, exist_ok=True)
    
    # Save file
    file_path = os.path.join(upload_dir, filename)
    file.save(file_path)
    
    # Calculate checksum
    checksum = calculate_checksum(file_path)
    
    # Create database record
    document = Document(
        uploaded_by=uploaded_by,
        group_id=group_id,
        document_type=document_type,
        file_name=filename,
        file_path=file_path,
        file_size=file_size,
        file_checksum=checksum
    )
    db.session.add(document)
    db.session.commit()
    
    return document.document_id, None
```

---

## Email Notifications

### 1. Proposal Submitted (To Coordinator)
**Subject:** New Proposal Submitted - Group {group_id}  
**Content:**
- Group members names
- Project title
- Submission date
- Link to review proposal

### 2. Plagiarism Alert (To Coordinator)
**Subject:** High Plagiarism Detected - Group {group_id}  
**Content:**
- Project title
- Similarity score
- Link to Turnitin report
- Action required

---

## Testing Checklist

- [ ] Student can register for FYP if eligible
- [ ] Ineligible students are blocked
- [ ] Group formation works (max 3 members)
- [ ] Proposal can be saved as draft
- [ ] Proposal validation works correctly
- [ ] PDF upload works
- [ ] Non-PDF files are rejected
- [ ] Files > 10MB are rejected
- [ ] File checksum is calculated
- [ ] Plagiarism check is triggered automatically
- [ ] Turnitin API integration works
- [ ] Similarity score is stored correctly
- [ ] Alert sent when similarity > 25%
- [ ] Coordinator receives submission notification

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 2: PANEL ASSIGNMENT & EVALUATION
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 3 & 4 - Coordinator Management & Faculty Reviews
# ═══════════════════════════════════════════════════════════════════

## Overview
Coordinator assigns faculty panel members to evaluate proposals. Panel members submit scores and recommendations.

**Corresponds to User Flow:**
- Chapter 3: Dr. Tamim reviews proposals and assigns panel (Dr. Ayesha, Dr. Bilal, Dr. Fatima)
- Chapter 4: Faculty evaluations (Dr. Ayesha: 88, Dr. Bilal: 85, Dr. Fatima: 90)
- Average score calculation: 87.67/100
- Email notifications to panel members with PDF attachments

---

## Database Tables

### Table 8: proposal_evaluations
**Purpose:** Panel member evaluation scores and feedback

```sql
CREATE TABLE proposal_evaluations (
    evaluation_id INT AUTO_INCREMENT PRIMARY KEY,
    proposal_id INT NOT NULL,
    evaluator_id INT NOT NULL,
    problem_clarity_score INT CHECK (problem_clarity_score BETWEEN 0 AND 20),
    objectives_clarity_score INT CHECK (objectives_clarity_score BETWEEN 0 AND 15),
    methodology_soundness_score INT CHECK (methodology_soundness_score BETWEEN 0 AND 25),
    innovation_feasibility_score INT CHECK (innovation_feasibility_score BETWEEN 0 AND 20),
    literature_review_score INT CHECK (literature_review_score BETWEEN 0 AND 10),
    presentation_quality_score INT CHECK (presentation_quality_score BETWEEN 0 AND 10),
    total_score INT,
    comments TEXT,
    recommendation ENUM('approve', 'reject', 'revision_required') NOT NULL,
    evaluated_at DATETIME,
    
    FOREIGN KEY (proposal_id) REFERENCES proposals(proposal_id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES faculty(faculty_id),
    UNIQUE KEY unique_evaluation (proposal_id, evaluator_id),
    INDEX idx_proposal (proposal_id)
) ENGINE=InnoDB;
```

**Scoring Rubric:**
- Problem Clarity: 0-20 points
- Objectives Clarity: 0-15 points
- Methodology Soundness: 0-25 points
- Innovation/Feasibility: 0-20 points
- Literature Review: 0-10 points
- Presentation Quality: 0-10 points
- **Total: 0-100 points**

**Pass Criteria:** Average score >= 60

---

### Table 9: proposal_comments
**Purpose:** Discussion thread on proposals

```sql
CREATE TABLE proposal_comments (
    comment_id INT AUTO_INCREMENT PRIMARY KEY,
    proposal_id INT NOT NULL,
    user_id INT NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (proposal_id) REFERENCES proposals(proposal_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_proposal (proposal_id)
) ENGINE=InnoDB;
```

---

## API Endpoints

### 1. POST /api/proposals/:id/assign-panel
**Purpose:** Assign panel members to evaluate proposal

**Request Body:**
```json
{
    "proposal_id": 78,
    "evaluator_ids": [5, 12, 18]
}
```

**Business Logic:**
1. Validate proposal exists and status='submitted'
2. Validate 2-3 evaluators provided
3. Check evaluators are faculty members
4. For each evaluator:
   - Create record in `proposal_evaluations` with `status='pending'`
5. Get proposal details and document
6. Send email to each panel member with:
   - Proposal title and abstract
   - PDF attachment
   - Evaluation deadline (7 days from assignment)
   - Link to evaluation form
7. Update `proposals.status = 'under_review'`

**Response:**
```json
{
    "success": true,
    "message": "Panel assigned successfully",
    "evaluators": [
        {"faculty_id": 5, "name": "Dr. Ali Khan"},
        {"faculty_id": 12, "name": "Dr. Sara Ahmed"},
        {"faculty_id": 18, "name": "Dr. Hassan Raza"}
    ]
}
```

---

### 2. GET /api/proposals/:id/evaluators
**Purpose:** Get assigned panel members for proposal

**Response:**
```json
{
    "success": true,
    "evaluators": [
        {
            "evaluator_id": 5,
            "name": "Dr. Ali Khan",
            "designation": "Associate Professor",
            "has_evaluated": false
        },
        {
            "evaluator_id": 12,
            "name": "Dr. Sara Ahmed",
            "designation": "Assistant Professor",
            "has_evaluated": true,
            "total_score": 85
        }
    ],
    "evaluation_progress": "1/3 completed"
}
```

---

### 3. POST /api/proposals/:id/evaluate
**Purpose:** Submit evaluation scores

**Request Body:**
```json
{
    "proposal_id": 78,
    "evaluator_id": 5,
    "problem_clarity_score": 18,
    "objectives_clarity_score": 14,
    "methodology_soundness_score": 22,
    "innovation_feasibility_score": 17,
    "literature_review_score": 8,
    "presentation_quality_score": 9,
    "comments": "Good proposal with clear objectives. Methodology needs minor improvements.",
    "recommendation": "approve"
}
```

**Business Logic:**
1. Validate all scores within allowed ranges
2. Calculate `total_score = sum of all scores`
3. Update `proposal_evaluations` record:
   - Set all score fields
   - Set `evaluated_at = NOW()`
4. Check if all panel members have evaluated:
   ```sql
   SELECT COUNT(*) FROM proposal_evaluations 
   WHERE proposal_id = 78 AND evaluated_at IS NOT NULL
   ```
5. If all evaluated:
   - Calculate average score:
     ```sql
     SELECT AVG(total_score) FROM proposal_evaluations WHERE proposal_id = 78
     ```
   - Send notification to coordinator
6. Return success

**Response:**
```json
{
    "success": true,
    "total_score": 88,
    "message": "Evaluation submitted successfully"
}
```

**Validation Rules:**
- All scores must be within specified ranges
- Comments required (min 20 characters)
- Recommendation must be one of: approve, reject, revision_required

---

### 4. GET /api/proposals/:id/evaluations
**Purpose:** Get all evaluations for a proposal

**Response:**
```json
{
    "success": true,
    "evaluations": [
        {
            "evaluator_name": "Dr. Ali Khan",
            "total_score": 88,
            "recommendation": "approve",
            "comments": "Good proposal...",
            "evaluated_at": "2025-12-05T14:30:00"
        },
        {
            "evaluator_name": "Dr. Sara Ahmed",
            "total_score": 82,
            "recommendation": "approve",
            "comments": "Well structured...",
            "evaluated_at": "2025-12-06T10:15:00"
        }
    ],
    "average_score": 85,
    "all_evaluated": true
}
```

---

### 5. POST /api/proposals/:id/approve
**Purpose:** Coordinator approves proposal

**Request Body:**
```json
{
    "proposal_id": 78,
    "approved_by": 3
}
```

**Business Logic:**
1. Validate all evaluations completed:
   ```sql
   SELECT COUNT(*) FROM proposal_evaluations 
   WHERE proposal_id = 78 AND evaluated_at IS NOT NULL
   ```
2. Calculate average score
3. Check `average_score >= 60`
4. Check `plagiarism_score < 25%`
5. If all conditions met:
   - Update `proposals.status = 'approved'`
   - Set `approval_date = NOW()`
   - Set `approved_by = coordinator_id`
6. Send notification emails to all group members
7. Return success

**Response:**
```json
{
    "success": true,
    "message": "Proposal approved successfully",
    "average_score": 85
}
```

**Approval Conditions:**
- All panel members evaluated ✓
- Average score >= 60 ✓
- Plagiarism score < 25% ✓

---

### 6. POST /api/proposals/:id/reject
**Purpose:** Coordinator rejects proposal

**Request Body:**
```json
{
    "proposal_id": 78,
    "rejection_reason": "Methodology is not feasible. Plagiarism score too high."
}
```

**Business Logic:**
1. Update `proposals.status = 'rejected'`
2. Set `rejection_reason`
3. Send notification to students with detailed feedback
4. Return success

---

### 7. POST /api/proposals/:id/request-revision
**Purpose:** Request proposal revision

**Request Body:**
```json
{
    "proposal_id": 78,
    "revision_comments": "Please improve methodology section and reduce plagiarism."
}
```

**Business Logic:**
1. Check `revision_count < 2` (max 2 revisions allowed)
2. Update `proposals.status = 'revision_required'`
3. Increment `revision_count`
4. Send notification to students
5. If `revision_count >= 2` and still not approved:
   - Automatically reject proposal

**Response:**
```json
{
    "success": true,
    "message": "Revision requested",
    "revision_count": 1,
    "revisions_remaining": 1
}
```

---

## Email Notifications

### 1. Panel Assignment (To Evaluators)
**Subject:** Proposal Evaluation Assignment - Group {group_id}  
**Content:**
- Project title
- Group members
- Evaluation deadline (7 days)
- PDF attachment
- Link to evaluation form

### 2. All Evaluations Complete (To Coordinator)
**Subject:** All Evaluations Complete - Group {group_id}  
**Content:**
- Project title
- Average score
- Individual scores
- Link to approve/reject

### 3. Proposal Approved (To Students)
**Subject:** Congratulations! Your Proposal is Approved  
**Content:**
- Approval confirmation
- Average score
- Next steps (supervisor assignment)

### 4. Proposal Rejected (To Students)
**Subject:** Proposal Decision - Revision Required  
**Content:**
- Rejection reason
- Evaluator feedback
- Option to submit new proposal

---

## Testing Checklist

- [ ] Coordinator can assign 2-3 panel members
- [ ] Panel members receive email notifications
- [ ] Evaluators can submit scores
- [ ] Score validation works (within ranges)
- [ ] Total score calculated correctly
- [ ] Average score calculated when all evaluated
- [ ] Coordinator notified when all evaluated
- [ ] Approval works when conditions met
- [ ] Approval blocked if score < 60
- [ ] Approval blocked if plagiarism > 25%
- [ ] Rejection works with reason
- [ ] Revision request works (max 2 times)
- [ ] Auto-reject after 2 failed revisions

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 3: PROPOSAL DEFENSE SCHEDULING
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 5 & 6 - Approval & Defense Day
# ═══════════════════════════════════════════════════════════════════

## Overview
Coordinator schedules proposal defense sessions with conflict detection and calendar integration.

**Corresponds to User Flow:**
- Chapter 5: Dr. Tamim approves proposal (score 87.67, plagiarism 18%)
- Defense scheduled for October 25, 2025, 10:00 AM, Room D-205
- Conflict detection (Room D-201 was booked, changed to D-205)
- ICS calendar file generation
- Chapter 6: Defense day - Panel evaluates (Dr. Ayesha: 88, Dr. Bilal: 84, Dr. Fatima: 89)
- Average: 87/100 → PASS

---

## Database Tables

### Table 10: defenses
**Purpose:** Defense session scheduling and results

```sql
CREATE TABLE defenses (
    defense_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    defense_type ENUM('proposal', 'initial', 'midterm', 'final') NOT NULL,
    scheduled_date DATETIME NOT NULL,
    duration_minutes INT DEFAULT 45,
    room_number VARCHAR(50),
    zoom_link VARCHAR(500),
    status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') DEFAULT 'scheduled',
    overall_score DECIMAL(5,2),
    result ENUM('pass', 'fail', 'conditional_pass') NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_group_type (group_id, defense_type),
    INDEX idx_date (scheduled_date)
) ENGINE=InnoDB;
```

**Key Fields:**
- `defense_type`: proposal, initial, midterm, final
- `duration_minutes`: Default 45 minutes
- `overall_score`: Weighted average of panel scores
- `result`: pass (>=60), conditional_pass (50-59), fail (<50)

---

### Table 11: defense_panels
**Purpose:** Panel member assignments for defenses

```sql
CREATE TABLE defense_panels (
    panel_assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    defense_id INT NOT NULL,
    faculty_id INT NOT NULL,
    panel_role ENUM('chair', 'internal_examiner', 'external_examiner', 'supervisor', 'observer') NOT NULL,
    evaluation_submitted BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (defense_id) REFERENCES defenses(defense_id) ON DELETE CASCADE,
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
    UNIQUE KEY unique_panel_member (defense_id, faculty_id),
    INDEX idx_defense (defense_id)
) ENGINE=InnoDB;
```

**Panel Roles:**
- `chair`: Leads the defense session
- `internal_examiner`: Faculty from same department
- `external_examiner`: Faculty from outside (final defense only)
- `supervisor`: Student's supervisor (observer role)
- `observer`: Additional faculty member

---

### Table 12: defense_scores
**Purpose:** Individual panel member scores for defenses

```sql
CREATE TABLE defense_scores (
    score_id INT AUTO_INCREMENT PRIMARY KEY,
    defense_id INT NOT NULL,
    evaluator_id INT NOT NULL,
    presentation_score INT CHECK (presentation_score BETWEEN 0 AND 20),
    technical_content_score INT CHECK (technical_content_score BETWEEN 0 AND 30),
    demonstration_score INT CHECK (demonstration_score BETWEEN 0 AND 20),
    documentation_score INT CHECK (documentation_score BETWEEN 0 AND 20),
    qa_performance_score INT CHECK (qa_performance_score BETWEEN 0 AND 10),
    total_score INT,
    comments TEXT,
    recommendations TEXT,
    submitted_at DATETIME,
    
    FOREIGN KEY (defense_id) REFERENCES defenses(defense_id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES faculty(faculty_id),
    UNIQUE KEY unique_score (defense_id, evaluator_id),
    INDEX idx_defense (defense_id)
) ENGINE=InnoDB;
```

**Defense Scoring Rubric:**
- Presentation Quality: 0-20 points
- Technical Content: 0-30 points
- Demonstration: 0-20 points
- Documentation: 0-20 points
- Q&A Performance: 0-10 points
- **Total: 0-100 points**

---

## API Endpoints

### 1. POST /api/defenses
**Purpose:** Schedule defense session

**Request Body:**
```json
{
    "group_id": 45,
    "defense_type": "proposal",
    "scheduled_date": "2025-12-15T10:00:00",
    "duration_minutes": 45,
    "room_number": "D201",
    "zoom_link": "https://zoom.us/j/123456789",
    "panel_members": [
        {"faculty_id": 5, "panel_role": "chair"},
        {"faculty_id": 12, "panel_role": "internal_examiner"},
        {"faculty_id": 18, "panel_role": "internal_examiner"}
    ]
}
```

**Business Logic:**
1. Validate `scheduled_date` is future date
2. **Conflict Detection:**
   - Check group has no other defense at same time:
     ```sql
     SELECT * FROM defenses 
     WHERE group_id = 45 
     AND scheduled_date = '2025-12-15 10:00:00'
     AND status != 'cancelled'
     ```
   - Check room availability:
     ```sql
     SELECT * FROM defenses 
     WHERE room_number = 'D201'
     AND scheduled_date = '2025-12-15 10:00:00'
     AND status != 'cancelled'
     ```
   - Check each panel member availability:
     ```sql
     SELECT d.* FROM defenses d
     JOIN defense_panels dp ON d.defense_id = dp.defense_id
     WHERE dp.faculty_id = 5
     AND d.scheduled_date = '2025-12-15 10:00:00'
     AND d.status != 'cancelled'
     ```
3. If conflicts found, return error with conflict details
4. If no conflicts:
   - Create record in `defenses` table
   - For each panel member:
     - Create record in `defense_panels` table
5. Generate ICS calendar file
6. Send email notifications to:
   - All group members
   - All panel members
7. Return success

**Response (Success):**
```json
{
    "success": true,
    "defense_id": 156,
    "message": "Defense scheduled successfully"
}
```

**Response (Conflict):**
```json
{
    "success": false,
    "conflicts": [
        {
            "type": "room",
            "message": "Room D201 is already booked at this time"
        },
        {
            "type": "panel_member",
            "faculty_name": "Dr. Ali Khan",
            "message": "Dr. Ali Khan has another defense at this time"
        }
    ]
}
```

---

### 2. GET /api/defenses/check-availability
**Purpose:** Check availability before scheduling

**Query Parameters:**
- `date`: 2025-12-15T10:00:00
- `room`: D201
- `panel_ids`: 5,12,18
- `group_id`: 45

**Response:**
```json
{
    "success": true,
    "available": false,
    "conflicts": [
        {
            "type": "room",
            "message": "Room D201 is booked from 10:00-11:00"
        }
    ],
    "suggestions": [
        {
            "time": "2025-12-15T14:00:00",
            "room": "D201",
            "available": true
        },
        {
            "time": "2025-12-15T10:00:00",
            "room": "D203",
            "available": true
        }
    ]
}
```

---

### 3. GET /api/defenses
**Purpose:** Get all defenses (with filters)

**Query Parameters:**
- `defense_type`: proposal|initial|midterm|final
- `status`: scheduled|completed|cancelled
- `date_from`: 2025-12-01
- `date_to`: 2025-12-31

**Response:**
```json
{
    "success": true,
    "defenses": [
        {
            "defense_id": 156,
            "group_id": 45,
            "project_title": "AI Medical Diagnosis",
            "defense_type": "proposal",
            "scheduled_date": "2025-12-15T10:00:00",
            "room_number": "D201",
            "status": "scheduled",
            "panel_members": [
                {"name": "Dr. Ali Khan", "role": "chair"},
                {"name": "Dr. Sara Ahmed", "role": "internal_examiner"}
            ]
        }
    ]
}
```

---

### 4. GET /api/defenses/:id
**Purpose:** Get defense details

**Response:**
```json
{
    "success": true,
    "defense": {
        "defense_id": 156,
        "group_id": 45,
        "students": [
            {"name": "Muhammad Shawkat", "registration": "01-111-191-001"},
            {"name": "Muhammad Hamza", "registration": "01-111-191-002"}
        ],
        "project_title": "AI Medical Diagnosis System",
        "defense_type": "proposal",
        "scheduled_date": "2025-12-15T10:00:00",
        "duration_minutes": 45,
        "room_number": "D201",
        "zoom_link": "https://zoom.us/j/123456789",
        "status": "scheduled",
        "panel_members": [
            {
                "faculty_id": 5,
                "name": "Dr. Ali Khan",
                "role": "chair",
                "evaluation_submitted": false
            }
        ],
        "documents": [
            {
                "type": "proposal",
                "url": "/api/documents/234/download"
            }
        ]
    }
}
```

---

### 5. PUT /api/defenses/:id
**Purpose:** Update defense schedule

**Request Body:**
```json
{
    "scheduled_date": "2025-12-16T14:00:00",
    "room_number": "D203"
}
```

**Business Logic:**
1. Validate defense exists
2. Check conflicts with new date/room
3. Update defense record
4. Send update notifications to all participants

---

### 6. DELETE /api/defenses/:id
**Purpose:** Cancel defense

**Business Logic:**
1. Update `status = 'cancelled'`
2. Send cancellation emails to all participants

---

## Implementation Code

### Calendar File Generation (utils/calendar_generator.py)
```python
from icalendar import Calendar, Event
from datetime import datetime

def generate_ics_file(defense):
    """Generate ICS calendar file for defense"""
    cal = Calendar()
    cal.add('prodid', '-//FYP Management System//EN')
    cal.add('version', '2.0')
    
    event = Event()
    event.add('summary', f'{defense.defense_type.upper()} Defense - {defense.project_title}')
    event.add('dtstart', defense.scheduled_date)
    event.add('dtend', defense.scheduled_date + timedelta(minutes=defense.duration_minutes))
    event.add('location', defense.room_number or defense.zoom_link)
    event.add('description', f'Defense for Group {defense.group_id}')
    
    cal.add_component(event)
    
    return cal.to_ical()
```

---

## Email Notifications

### 1. Defense Scheduled (To Students)
**Subject:** Defense Scheduled - {defense_type}  
**Content:**
- Defense date and time
- Room number / Zoom link
- Duration
- Panel members
- Preparation guidelines
- ICS calendar attachment

### 2. Defense Scheduled (To Panel Members)
**Subject:** Defense Panel Assignment - {defense_type}  
**Content:**
- Defense date and time
- Group members
- Project title
- Your role (chair/examiner)
- Documents to review
- ICS calendar attachment

### 3. Defense Reminder (48 hours before)
**Subject:** Reminder: Defense Tomorrow  
**Content:**
- Defense details
- Final preparation checklist

---

## Testing Checklist

- [ ] Defense can be scheduled with valid data
- [ ] Future date validation works
- [ ] Room conflict detection works
- [ ] Panel member conflict detection works
- [ ] Group conflict detection works
- [ ] Conflict suggestions provided
- [ ] ICS calendar file generated
- [ ] Email notifications sent to all participants
- [ ] Defense can be rescheduled
- [ ] Defense can be cancelled
- [ ] Reminder emails sent 48 hours before

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 4: SUPERVISOR ALLOCATION
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 7 - Supervisor Assignment
# ═══════════════════════════════════════════════════════════════════

## Overview
Automatic and manual supervisor assignment using intelligent matching algorithm based on project domain and faculty expertise.

**Corresponds to User Flow:**
- Chapter 7: Dr. Tamim runs auto-assignment algorithm
- Ahmed's group matched with Dr. Amna Tariq (92% match score)
- Matching based on keywords: AI, Machine Learning, Healthcare, Deep Learning
- Dr. Amna's expertise: AI, Machine Learning, Neural Networks, Computer Vision
- Load balancing ensures no faculty exceeds 5 groups
- Email notifications to students and supervisor

---

## Database Tables

### Table 13: supervision_assignments
**Purpose:** Supervisor-student group pairings

```sql
CREATE TABLE supervision_assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    supervisor_id INT NOT NULL,
    assigned_date DATE NOT NULL,
    assignment_status ENUM('active', 'completed', 'terminated') DEFAULT 'active',
    total_meetings INT DEFAULT 0,
    last_meeting_date DATE,
    supervisor_rating DECIMAL(2,1),
    
    FOREIGN KEY (supervisor_id) REFERENCES faculty(faculty_id),
    UNIQUE KEY unique_group_supervisor (group_id, supervisor_id),
    INDEX idx_supervisor (supervisor_id),
    INDEX idx_status (assignment_status)
) ENGINE=InnoDB;
```

**Key Fields:**
- `total_meetings`: Auto-incremented when logbook verified
- `last_meeting_date`: Updated on logbook verification
- `supervisor_rating`: Student feedback (0-5 scale)

---

## API Endpoints

### 1. POST /api/supervision/auto-assign
**Purpose:** Run automatic supervisor assignment algorithm

**Request Body:**
```json
{
    "semester": "Fall2025"
}
```

**Algorithm Logic:**
```python
def auto_assign_supervisors():
    # Step 1: Get unassigned groups with approved proposals
    unassigned_groups = db.session.query(Proposal).filter(
        Proposal.status == 'approved',
        ~exists().where(SupervisionAssignment.group_id == Proposal.group_id)
    ).all()
    
    # Step 2: Get available faculty
    available_faculty = db.session.query(Faculty).filter(
        Faculty.is_available_supervisor == True,
        Faculty.current_supervision_count < Faculty.max_supervision_load
    ).all()
    
    assignments = []
    
    # Step 3: Calculate match scores
    for group in unassigned_groups:
        proposal = group.proposal
        project_domain = proposal.domain
        project_keywords = extract_keywords(proposal.title + " " + proposal.objectives)
        
        match_scores = []
        
        for faculty in available_faculty:
            # Get faculty expertise areas (JSON array)
            expertise = json.loads(faculty.expertise_areas)
            
            # Calculate match score
            score = calculate_match_score(project_keywords, expertise, project_domain)
            
            match_scores.append({
                'faculty_id': faculty.faculty_id,
                'faculty_name': faculty.name,
                'match_score': score,
                'current_load': faculty.current_supervision_count
            })
        
        # Sort by match score (descending)
        match_scores.sort(key=lambda x: x['match_score'], reverse=True)
        
        # Assign to best match who hasn't exceeded load
        for match in match_scores:
            faculty = next(f for f in available_faculty if f.faculty_id == match['faculty_id'])
            if faculty.current_supervision_count < faculty.max_supervision_load:
                assignments.append({
                    'group_id': group.group_id,
                    'supervisor_id': faculty.faculty_id,
                    'supervisor_name': faculty.name,
                    'match_score': match['match_score']
                })
                faculty.current_supervision_count += 1  # Temporary increment
                break
    
    # Step 4: Load balancing
    assignments = balance_workload(assignments, available_faculty)
    
    return assignments

def calculate_match_score(project_keywords, faculty_expertise, project_domain):
    """Calculate match percentage between project and faculty expertise"""
    score = 0
    total_keywords = len(project_keywords)
    
    for keyword in project_keywords:
        for expertise in faculty_expertise:
            if keyword.lower() in expertise.lower() or expertise.lower() in keyword.lower():
                score += 1
                break
    
    # Domain exact match bonus
    if project_domain in faculty_expertise:
        score += 5
    
    # Convert to percentage
    match_percentage = (score / (total_keywords + 5)) * 100
    return round(match_percentage, 2)

def balance_workload(assignments, faculty_list):
    """Ensure no faculty has significantly more groups than others"""
    # Calculate load distribution
    load_counts = {}
    for faculty in faculty_list:
        load_counts[faculty.faculty_id] = faculty.current_supervision_count
    
    # Find max and min loads
    max_load = max(load_counts.values())
    min_load = min(load_counts.values())
    
    # If difference > 2, rebalance
    if max_load - min_load > 2:
        # Redistribute some assignments from overloaded to underloaded faculty
        # (Implementation details omitted for brevity)
        pass
    
    return assignments
```

**Response:**
```json
{
    "success": true,
    "assignments": [
        {
            "group_id": 45,
            "project_title": "AI Medical Diagnosis",
            "supervisor_id": 5,
            "supervisor_name": "Dr. Ali Khan",
            "match_score": 85.5,
            "current_load": 3
        },
        {
            "group_id": 46,
            "project_title": "IoT Smart Home",
            "supervisor_id": 12,
            "supervisor_name": "Dr. Sara Ahmed",
            "match_score": 78.2,
            "current_load": 2
        }
    ],
    "statistics": {
        "total_groups": 25,
        "assigned": 25,
        "average_match_score": 81.3
    }
}
```

---

### 2. POST /api/supervision/assignments
**Purpose:** Save supervisor assignments (manual or auto)

**Request Body:**
```json
{
    "assignments": [
        {"group_id": 45, "supervisor_id": 5},
        {"group_id": 46, "supervisor_id": 12}
    ]
}
```

**Business Logic:**
1. Validate all groups and supervisors exist
2. Check supervisors haven't exceeded `max_supervision_load`
3. For each assignment:
   - Create record in `supervision_assignments`
   - Set `assigned_date = CURRENT_DATE`
   - Set `assignment_status = 'active'`
   - Increment `faculty.current_supervision_count`
4. Send email to students (introduce supervisor)
5. Send email to supervisors (introduce students)

**Response:**
```json
{
    "success": true,
    "message": "25 supervisors assigned successfully"
}
```

---

### 3. GET /api/supervision/supervisor/:id/students
**Purpose:** Get all students assigned to a supervisor

**Response:**
```json
{
    "success": true,
    "students": [
        {
            "group_id": 45,
            "students": [
                {"name": "Muhammad Shawkat", "email": "shawkat@bahria.edu.pk"},
                {"name": "Muhammad Hamza", "email": "hamza@bahria.edu.pk"}
            ],
            "project_title": "AI Medical Diagnosis",
            "progress_percentage": 45,
            "current_phase": "Phase 4: Development",
            "total_meetings": 8,
            "last_meeting_date": "2025-12-01"
        }
    ],
    "statistics": {
        "total_groups": 3,
        "average_progress": 52.3,
        "total_meetings": 24
    }
}
```

---

### 4. GET /api/faculty/available
**Purpose:** Get available faculty for supervision

**Query Parameters:**
- `expertise`: "Machine Learning" (optional filter)

**Response:**
```json
{
    "success": true,
    "faculty": [
        {
            "faculty_id": 5,
            "name": "Dr. Ali Khan",
            "designation": "Associate Professor",
            "expertise_areas": ["Machine Learning", "AI", "Data Science"],
            "current_load": 3,
            "max_load": 5,
            "available_slots": 2
        }
    ]
}
```

---

### 5. PUT /api/supervision/assignments/:id
**Purpose:** Change supervisor (reassignment)

**Request Body:**
```json
{
    "assignment_id": 123,
    "new_supervisor_id": 18,
    "reason": "Previous supervisor on leave"
}
```

**Business Logic:**
1. Terminate old assignment (`status = 'terminated'`)
2. Decrement old supervisor's count
3. Create new assignment
4. Increment new supervisor's count
5. Notify both supervisors and students

---

## Email Notifications

### 1. Supervisor Assigned (To Students)
**Subject:** Supervisor Assigned - {project_title}  
**Content:**
- Supervisor name and designation
- Contact information (email, office)
- Expertise areas
- Next steps (schedule first meeting)

### 2. Students Assigned (To Supervisor)
**Subject:** New Student Group Assigned  
**Content:**
- Student names and contact info
- Project title and abstract
- Proposal document link
- Supervision expectations

---

## Testing Checklist

- [ ] Auto-assignment algorithm runs successfully
- [ ] Match scores calculated correctly
- [ ] Load balancing works
- [ ] Manual assignment works
- [ ] Supervisor load limits enforced
- [ ] Duplicate assignments prevented
- [ ] Email notifications sent
- [ ] Supervisor can view assigned students
- [ ] Reassignment works correctly

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 5: SRS DEVELOPMENT
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 8 - Development Phase Begins
# ═══════════════════════════════════════════════════════════════════

## Overview
Students develop and submit Software Requirements Specification documents with version control and supervisor approval.

**Corresponds to User Flow:**
- Chapter 8: First meeting with Dr. Amna (November 1st)
- SRS document development and submission
- Version control for document revisions
- Supervisor review and approval
- Plagiarism check on SRS document

---

## Database Tables

### Table 14: document_versions
**Purpose:** Track document revision history

```sql
CREATE TABLE document_versions (
    version_id INT AUTO_INCREMENT PRIMARY KEY,
    document_id INT NOT NULL,
    version_number INT NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    changes_description TEXT,
    
    FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE,
    INDEX idx_document (document_id)
) ENGINE=InnoDB;
```

---

## API Endpoints

### 1. POST /api/documents/srs/upload
**Purpose:** Upload SRS document

**Request (Multipart Form Data):**
- `file`: PDF file
- `group_id`: 45
- `uploaded_by`: 123
- `changes_description`: "Added use case diagrams"

**Business Logic:**
1. Check if SRS document already exists for this group
2. If exists:
   - Increment version number
   - Create new record in `document_versions`
   - Keep old file for history
3. If new:
   - Create new document record with `version = 1`
4. Save file to `/uploads/documents/{group_id}/srs_v{version}.pdf`
5. Trigger plagiarism check
6. Notify supervisor

**Response:**
```json
{
    "success": true,
    "document_id": 345,
    "version": 2,
    "message": "SRS version 2 uploaded successfully"
}
```

---

### 2. GET /api/documents/srs/:groupId/versions
**Purpose:** Get all SRS versions for a group

**Response:**
```json
{
    "success": true,
    "versions": [
        {
            "version": 1,
            "uploaded_at": "2025-11-15T10:00:00",
            "uploaded_by": "Muhammad Shawkat",
            "file_url": "/api/documents/345/download?version=1",
            "plagiarism_score": 15.2
        },
        {
            "version": 2,
            "uploaded_at": "2025-11-20T14:30:00",
            "uploaded_by": "Muhammad Hamza",
            "changes_description": "Added use case diagrams",
            "file_url": "/api/documents/345/download?version=2",
            "plagiarism_score": 12.8
        }
    ],
    "current_version": 2,
    "approval_status": "pending"
}
```

---

### 3. POST /api/documents/srs/:id/approve
**Purpose:** Supervisor approves SRS

**Request Body:**
```json
{
    "document_id": 345,
    "supervisor_id": 5,
    "feedback": "Well structured SRS. Good work!",
    "score": 85
}
```

**Business Logic:**
1. Validate supervisor is assigned to this group
2. Update document status to 'approved'
3. Store feedback and score
4. Update milestone: SRS_APPROVED = TRUE
5. Notify students

**Response:**
```json
{
    "success": true,
    "message": "SRS approved successfully"
}
```

---

### 4. POST /api/documents/srs/:id/request-revision
**Purpose:** Supervisor requests SRS revision

**Request Body:**
```json
{
    "document_id": 345,
    "feedback": "Please add more detailed use cases and improve ER diagram."
}
```

**Business Logic:**
1. Update document status to 'revision_required'
2. Store feedback
3. Notify students

---

## Email Notifications

### 1. SRS Uploaded (To Supervisor)
**Subject:** SRS Document Submitted - Group {group_id}  
**Content:**
- Project title
- Version number
- Changes description
- Download link
- Review request

### 2. SRS Approved (To Students)
**Subject:** SRS Approved  
**Content:**
- Approval confirmation
- Supervisor feedback
- Score
- Next steps (begin development)

### 3. SRS Revision Required (To Students)
**Subject:** SRS Revision Requested  
**Content:**
- Supervisor feedback
- Required changes
- Resubmission instructions

---

## Testing Checklist

- [ ] SRS upload works
- [ ] Version numbering works correctly
- [ ] Old versions preserved
- [ ] Plagiarism check triggered
- [ ] Supervisor can approve SRS
- [ ] Supervisor can request revision
- [ ] Version history accessible
- [ ] Email notifications sent

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 6: DEVELOPMENT & LOGBOOK MANAGEMENT
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 8, 9, 10 - Regular Meetings & Documentation
# ═══════════════════════════════════════════════════════════════════

## Overview
Students document regular supervisor meetings through digital logbook with signature verification.

**Corresponds to User Flow:**
- Chapter 8: First meeting (Nov 1st, 60 minutes) - Ahmed creates logbook entry
- Discussion summary (587 characters), action items, digital signature
- Chapter 9: Dr. Amna verifies logbook entry (Nov 2nd)
- Supervisor feedback: "Excellent documentation!"
- Meeting counter: 1/10 (minimum required)
- Chapter 10: Regular meetings every Tuesday (8 meetings documented)
- Total meetings tracked in supervision_assignments table

---

## Database Tables

### Table 15: logbook_entries
**Purpose:** Meeting documentation and verification

```sql
CREATE TABLE logbook_entries (
    entry_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    meeting_date DATETIME NOT NULL,
    duration_minutes INT NOT NULL,
    agenda TEXT,
    discussion_summary TEXT NOT NULL,
    action_items JSON,
    student_signature TEXT,
    supervisor_feedback TEXT,
    supervisor_signature TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (assignment_id) REFERENCES supervision_assignments(assignment_id) ON DELETE CASCADE,
    INDEX idx_assignment (assignment_id),
    INDEX idx_verified (is_verified)
) ENGINE=InnoDB;
```

**Key Fields:**
- `action_items`: JSON array e.g. `["Complete database schema", "Fix UI bugs"]`
- `student_signature`: Base64 encoded signature image
- `supervisor_signature`: Base64 encoded signature image
- `is_verified`: FALSE until supervisor verifies

---

## API Endpoints

### 1. POST /api/logbook/entries
**Purpose:** Create logbook entry after meeting

**Request Body:**
```json
{
    "assignment_id": 123,
    "meeting_date": "2025-12-01T14:00:00",
    "duration_minutes": 60,
    "agenda": "Discuss database design and API implementation",
    "discussion_summary": "Reviewed the database schema. Supervisor suggested adding indexes for better performance. Discussed REST API structure and authentication flow. Agreed on JWT token-based authentication.",
    "action_items": [
        "Add indexes to users and proposals tables",
        "Implement JWT authentication",
        "Complete API documentation",
        "Prepare for initial defense"
    ],
    "student_signature": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

**Business Logic:**
1. Validate `meeting_date` is not in future
2. Validate `duration_minutes` between 15 and 180
3. Validate `discussion_summary` min 50 characters
4. Create record in `logbook_entries`
5. Set `is_verified = FALSE`
6. Send notification to supervisor

**Response:**
```json
{
    "success": true,
    "entry_id": 456,
    "message": "Logbook entry created. Awaiting supervisor verification."
}
```

**Validation Rules:**
- Meeting date: Cannot be in future
- Duration: 15-180 minutes
- Discussion summary: Min 50 characters
- Action items: At least 1 item
- Student signature: Required

---

### 2. GET /api/logbook/entries
**Purpose:** Get logbook entries (with filters)

**Query Parameters:**
- `assignment_id`: 123
- `is_verified`: true|false
- `date_from`: 2025-11-01
- `date_to`: 2025-12-31

**Response:**
```json
{
    "success": true,
    "entries": [
        {
            "entry_id": 456,
            "meeting_date": "2025-12-01T14:00:00",
            "duration_minutes": 60,
            "agenda": "Discuss database design",
            "discussion_summary": "Reviewed the database schema...",
            "action_items": [
                "Add indexes to tables",
                "Implement JWT authentication"
            ],
            "is_verified": true,
            "verified_at": "2025-12-02T09:00:00",
            "supervisor_feedback": "Good progress. Keep it up!"
        }
    ],
    "statistics": {
        "total_entries": 10,
        "verified": 8,
        "pending": 2,
        "total_hours": 12.5
    }
}
```

---

### 3. POST /api/logbook/entries/:id/verify
**Purpose:** Supervisor verifies logbook entry

**Request Body:**
```json
{
    "entry_id": 456,
    "supervisor_feedback": "Excellent progress on database design. Make sure to test the API endpoints thoroughly.",
    "supervisor_signature": "data:image/png;base64,iVBORw0KGgoAAAANS..."
}
```

**Business Logic:**
1. Validate entry exists and not already verified
2. Validate supervisor is assigned to this group
3. Update logbook entry:
   - Set `supervisor_feedback`
   - Set `supervisor_signature`
   - Set `is_verified = TRUE`
   - Set `verified_at = NOW()`
4. Update supervision assignment:
   - Increment `total_meetings` by 1
   - Update `last_meeting_date`
5. Send notification to students

**Response:**
```json
{
    "success": true,
    "message": "Logbook entry verified successfully"
}
```

---

### 4. GET /api/logbook/student/:studentId
**Purpose:** Get all logbook entries for a student

**Response:**
```json
{
    "success": true,
    "student": {
        "name": "Muhammad Shawkat",
        "group_id": 45,
        "supervisor": "Dr. Ali Khan"
    },
    "entries": [...],
    "statistics": {
        "total_meetings": 10,
        "verified_meetings": 8,
        "total_hours": 12.5,
        "average_duration": 75,
        "meetings_this_month": 3,
        "last_meeting": "2025-12-01"
    },
    "requirement_met": true,
    "required_meetings": 10
}
```

**Meeting Requirement:** Minimum 10 verified meetings required for FYP completion

---

### 5. POST /api/logbook/entries/:id/reject
**Purpose:** Supervisor rejects logbook entry

**Request Body:**
```json
{
    "entry_id": 456,
    "rejection_reason": "Discussion summary is too brief. Please provide more details about what was discussed."
}
```

**Business Logic:**
1. Add rejection comment
2. Notify student to update entry
3. Entry remains unverified

---

## Implementation Code

### Signature Validation (utils/validators.py)
```python
import base64
import re

def validate_signature(signature_data):
    """Validate base64 encoded signature image"""
    if not signature_data:
        return False, "Signature is required"
    
    # Check if it's a valid base64 data URL
    pattern = r'^data:image/(png|jpeg|jpg);base64,[A-Za-z0-9+/=]+$'
    if not re.match(pattern, signature_data):
        return False, "Invalid signature format"
    
    # Extract base64 data
    try:
        base64_data = signature_data.split(',')[1]
        decoded = base64.b64decode(base64_data)
        
        # Check size (max 500KB)
        if len(decoded) > 500 * 1024:
            return False, "Signature image too large"
        
        return True, "Valid signature"
    except Exception as e:
        return False, f"Signature validation error: {str(e)}"
```

---

## Email Notifications

### 1. Logbook Entry Created (To Supervisor)
**Subject:** New Logbook Entry - Group {group_id}  
**Content:**
- Meeting date and duration
- Discussion summary
- Action items
- Link to verify entry

### 2. Logbook Verified (To Students)
**Subject:** Logbook Entry Verified  
**Content:**
- Meeting date
- Supervisor feedback
- Total verified meetings count

### 3. Logbook Rejected (To Students)
**Subject:** Logbook Entry Needs Revision  
**Content:**
- Rejection reason
- Instructions to update

---

## Testing Checklist

- [ ] Logbook entry can be created
- [ ] Future meeting dates rejected
- [ ] Duration validation works (15-180 min)
- [ ] Summary length validation works
- [ ] Signature validation works
- [ ] Supervisor can verify entry
- [ ] Meeting count incremented on verification
- [ ] Last meeting date updated
- [ ] Supervisor can reject entry
- [ ] Statistics calculated correctly
- [ ] Minimum 10 meetings requirement tracked
- [ ] Email notifications sent

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 7: PROGRESS TRACKING & GITHUB INTEGRATION
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 10 - Development Progress Tracking
# ═══════════════════════════════════════════════════════════════════

## Overview
Real-time progress monitoring with milestone tracking and GitHub repository integration for code activity analysis.

**Corresponds to User Flow:**
- Chapter 10: GitHub repository setup and commit tracking
- Progress milestones: Dataset finalized, Model training, 88% accuracy achieved
- Real-time progress percentage calculation
- GitHub API integration for commit analysis
- Contributor activity tracking (Ahmed, Sara, Hassan contributions)
- Weekly progress updates

---

## Database Tables

### Table 16: milestone_tracking
**Purpose:** Track major FYP milestones

```sql
CREATE TABLE milestone_tracking (
    milestone_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    milestone_name VARCHAR(100) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_date DATE,
    
    INDEX idx_group (group_id)
) ENGINE=InnoDB;
```

**Milestones:**
1. Proposal Approved
2. Proposal Defense Passed
3. Supervisor Assigned
4. SRS Approved
5. Regular Meetings (10+ meetings)
6. Initial Defense Passed
7. Midterm Defense Passed
8. Testing Completed
9. Final Documents Submitted
10. Final Defense Passed

---

### Table 17: progress_reports
**Purpose:** Periodic progress snapshots

```sql
CREATE TABLE progress_reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    group_id INT NOT NULL,
    report_date DATE NOT NULL,
    progress_percentage INT,
    current_phase VARCHAR(50),
    supervisor_comments TEXT,
    
    FOREIGN KEY (group_id) REFERENCES students(group_id),
    INDEX idx_group_date (group_id, report_date)
) ENGINE=InnoDB;
```

---

## API Endpoints

### 1. GET /api/students/:id/progress
**Purpose:** Get comprehensive progress data

**Response:**
```json
{
    "success": true,
    "progress": {
        "group_id": 45,
        "students": [
            {"name": "Muhammad Shawkat", "registration": "01-111-191-001"},
            {"name": "Muhammad Hamza", "registration": "01-111-191-002"}
        ],
        "project_title": "AI Medical Diagnosis System",
        "supervisor": "Dr. Ali Khan",
        "overall_percentage": 65,
        "current_phase": "Phase 6: Development",
        "milestones": [
            {"name": "Proposal Approved", "completed": true, "date": "2025-10-15"},
            {"name": "Proposal Defense Passed", "completed": true, "date": "2025-10-20"},
            {"name": "Supervisor Assigned", "completed": true, "date": "2025-10-25"},
            {"name": "SRS Approved", "completed": true, "date": "2025-11-10"},
            {"name": "Regular Meetings (10+)", "completed": true, "date": "2025-11-30"},
            {"name": "Initial Defense Passed", "completed": true, "date": "2025-11-15"},
            {"name": "Midterm Defense Passed", "completed": false, "date": null},
            {"name": "Testing Completed", "completed": false, "date": null},
            {"name": "Final Documents Submitted", "completed": false, "date": null},
            {"name": "Final Defense Passed", "completed": false, "date": null}
        ],
        "statistics": {
            "total_meetings": 12,
            "last_meeting": "2025-12-01",
            "documents_submitted": 3,
            "defenses_completed": 2,
            "defenses_remaining": 1
        }
    }
}
```

**Progress Calculation:**
```python
def calculate_progress(group_id):
    """Calculate overall progress percentage"""
    milestones = MilestoneTracking.query.filter_by(group_id=group_id).all()
    
    total_milestones = len(milestones)
    completed_milestones = sum(1 for m in milestones if m.is_completed)
    
    progress_percentage = (completed_milestones / total_milestones) * 100
    
    return round(progress_percentage, 2)
```

---

### 2. GET /api/github/:groupId/commits
**Purpose:** Get GitHub repository activity

**Business Logic:**
1. Get group's GitHub repository URL from database
2. Extract owner and repo name from URL
3. Call GitHub REST API:
   ```python
   GET https://api.github.com/repos/{owner}/{repo}/commits
   Headers: {
       "Authorization": "token {GITHUB_API_TOKEN}",
       "Accept": "application/vnd.github.v3+json"
   }
   Params: {
       "since": "2025-09-01T00:00:00Z",  # Last 90 days
       "per_page": 100
   }
   ```
4. Parse commit data:
   - Total commits count
   - Commits per contributor
   - Commits per day (for timeline graph)
   - Recent commits (last 10)
5. Cache results for 1 hour (to avoid API rate limits)
6. Return formatted data

**Response:**
```json
{
    "success": true,
    "repository": {
        "name": "ai-medical-diagnosis",
        "url": "https://github.com/shawkat/ai-medical-diagnosis",
        "owner": "shawkat"
    },
    "statistics": {
        "total_commits": 156,
        "contributors": [
            {"name": "Muhammad Shawkat", "commits": 89, "percentage": 57},
            {"name": "Muhammad Hamza", "commits": 67, "percentage": 43}
        ],
        "commits_last_30_days": 45,
        "last_commit_date": "2025-12-02T15:30:00Z"
    },
    "timeline": [
        {"date": "2025-11-01", "commits": 5},
        {"date": "2025-11-02", "commits": 3},
        {"date": "2025-11-03", "commits": 8}
    ],
    "recent_commits": [
        {
            "sha": "abc123",
            "message": "Implement user authentication",
            "author": "Muhammad Shawkat",
            "date": "2025-12-02T15:30:00Z"
        },
        {
            "sha": "def456",
            "message": "Add database migrations",
            "author": "Muhammad Hamza",
            "date": "2025-12-02T10:15:00Z"
        }
    ]
}
```

**Implementation Code:**
```python
import requests
from datetime import datetime, timedelta
from flask import current_app
import hashlib

def get_github_commits(group_id):
    """Fetch GitHub commits with caching"""
    # Check cache first
    cache_key = f"github_commits_{group_id}"
    cached_data = cache.get(cache_key)
    if cached_data:
        return cached_data
    
    # Get repository URL from database
    group = Student.query.filter_by(group_id=group_id).first()
    if not group or not group.github_repo_url:
        return {"error": "GitHub repository not configured"}
    
    # Parse repository URL
    # Example: https://github.com/owner/repo
    parts = group.github_repo_url.rstrip('/').split('/')
    owner = parts[-2]
    repo = parts[-1]
    
    # Calculate date 90 days ago
    since_date = (datetime.now() - timedelta(days=90)).isoformat() + 'Z'
    
    # Call GitHub API
    headers = {
        "Authorization": f"token {current_app.config['GITHUB_API_TOKEN']}",
        "Accept": "application/vnd.github.v3+json"
    }
    
    url = f"https://api.github.com/repos/{owner}/{repo}/commits"
    params = {
        "since": since_date,
        "per_page": 100
    }
    
    response = requests.get(url, headers=headers, params=params)
    
    if response.status_code != 200:
        return {"error": "Failed to fetch GitHub data"}
    
    commits = response.json()
    
    # Process commit data
    data = process_commit_data(commits, owner, repo)
    
    # Cache for 1 hour
    cache.set(cache_key, data, timeout=3600)
    
    return data

def process_commit_data(commits, owner, repo):
    """Process raw commit data into statistics"""
    total_commits = len(commits)
    
    # Count commits per contributor
    contributors = {}
    timeline = {}
    recent_commits = []
    
    for commit in commits:
        author = commit['commit']['author']['name']
        date = commit['commit']['author']['date'][:10]  # YYYY-MM-DD
        
        # Count by contributor
        contributors[author] = contributors.get(author, 0) + 1
        
        # Count by date
        timeline[date] = timeline.get(date, 0) + 1
        
        # Collect recent commits (first 10)
        if len(recent_commits) < 10:
            recent_commits.append({
                "sha": commit['sha'][:7],
                "message": commit['commit']['message'].split('\n')[0],
                "author": author,
                "date": commit['commit']['author']['date']
            })
    
    # Calculate contributor percentages
    contributor_list = [
        {
            "name": name,
            "commits": count,
            "percentage": round((count / total_commits) * 100, 1)
        }
        for name, count in contributors.items()
    ]
    
    # Sort timeline by date
    timeline_list = [
        {"date": date, "commits": count}
        for date, count in sorted(timeline.items())
    ]
    
    return {
        "repository": {
            "name": repo,
            "url": f"https://github.com/{owner}/{repo}",
            "owner": owner
        },
        "statistics": {
            "total_commits": total_commits,
            "contributors": contributor_list,
            "commits_last_30_days": sum(1 for c in commits if is_within_days(c, 30)),
            "last_commit_date": commits[0]['commit']['author']['date'] if commits else None
        },
        "timeline": timeline_list,
        "recent_commits": recent_commits
    }
```

---

### 3. POST /api/milestones/update
**Purpose:** Update milestone completion status

**Request Body:**
```json
{
    "group_id": 45,
    "milestone_name": "Midterm Defense Passed",
    "is_completed": true
}
```

**Business Logic:**
1. Update milestone record
2. Set `completed_date = CURRENT_DATE`
3. Recalculate overall progress percentage
4. Update current phase based on milestones

---

## Testing Checklist

- [ ] Progress percentage calculated correctly
- [ ] Milestones tracked accurately
- [ ] GitHub API integration works
- [ ] Commit statistics calculated correctly
- [ ] Contributor analysis works
- [ ] Timeline data formatted correctly
- [ ] Caching works (1 hour)
- [ ] API rate limits handled
- [ ] Progress updates in real-time

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 8: DEFENSE SESSIONS (Initial, Midterm, Final)
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 11, 12, 14 - Multiple Defense Sessions
# ═══════════════════════════════════════════════════════════════════

## Overview
Panel members evaluate defense presentations and submit scores. System calculates weighted averages and determines pass/fail results.

**Corresponds to User Flow:**
- Chapter 11: Initial Defense (January 15, 2026) - Working prototype demo
- Chapter 12: Midterm Defense (March 2026) - 90% accuracy achieved
- Chapter 14: Final Defense (May 2026) - External examiner Dr. Khalid (40% weight)
- Weighted scoring: External 40%, Internal examiners 20% each
- Pass/Fail determination based on score >= 60
- Email notifications with results

---

## API Endpoints

### 1. POST /api/defenses/:id/scores
**Purpose:** Submit defense evaluation scores

**Request Body:**
```json
{
    "defense_id": 156,
    "evaluator_id": 5,
    "presentation_score": 18,
    "technical_content_score": 26,
    "demonstration_score": 18,
    "documentation_score": 17,
    "qa_performance_score": 8,
    "comments": "Excellent presentation with clear explanations. Technical implementation is solid. Good handling of questions.",
    "recommendations": "Consider adding more test cases. Improve error handling in API."
}
```

**Business Logic:**
1. Validate all scores within ranges:
   - Presentation: 0-20
   - Technical Content: 0-30
   - Demonstration: 0-20
   - Documentation: 0-20
   - Q&A Performance: 0-10
2. Calculate `total_score = sum of all scores` (max 100)
3. Create record in `defense_scores` table
4. Set `submitted_at = NOW()`
5. Update `defense_panels.evaluation_submitted = TRUE`
6. Check if all panel members submitted scores
7. If all submitted:
   - Calculate weighted average score
   - Determine result (pass/fail/conditional)
   - Update defense record
   - Send notifications

**Response:**
```json
{
    "success": true,
    "total_score": 87,
    "message": "Evaluation submitted successfully"
}
```

---

### 2. GET /api/defenses/:id/scores
**Purpose:** Get all scores for a defense

**Response:**
```json
{
    "success": true,
    "defense": {
        "defense_id": 156,
        "defense_type": "final",
        "group_id": 45,
        "project_title": "AI Medical Diagnosis System"
    },
    "scores": [
        {
            "evaluator_name": "Dr. Ali Khan",
            "panel_role": "chair",
            "is_external": false,
            "total_score": 87,
            "breakdown": {
                "presentation": 18,
                "technical_content": 26,
                "demonstration": 18,
                "documentation": 17,
                "qa_performance": 8
            },
            "comments": "Excellent presentation...",
            "submitted_at": "2025-12-15T11:00:00"
        },
        {
            "evaluator_name": "Dr. External Examiner",
            "panel_role": "external_examiner",
            "is_external": true,
            "total_score": 82,
            "breakdown": {
                "presentation": 17,
                "technical_content": 25,
                "demonstration": 17,
                "documentation": 16,
                "qa_performance": 7
            },
            "comments": "Good work overall...",
            "submitted_at": "2025-12-15T11:15:00"
        }
    ],
    "overall_score": 84.2,
    "result": "pass",
    "all_evaluated": true
}
```

---

### 3. Score Calculation Logic

**For Proposal, Initial, Midterm Defenses (Equal Weighting):**
```python
def calculate_defense_score_equal(defense_id):
    """Calculate average score with equal weights"""
    scores = DefenseScore.query.filter_by(defense_id=defense_id).all()
    
    if not scores:
        return None
    
    total = sum(score.total_score for score in scores)
    average = total / len(scores)
    
    return round(average, 2)
```

**For Final Defense (External Examiner 40%, Internal 20% each):**
```python
def calculate_final_defense_score(defense_id):
    """Calculate weighted average for final defense"""
    # Get all scores with panel roles
    scores = db.session.query(DefenseScore, DefensePanel).join(
        DefensePanel,
        (DefenseScore.defense_id == DefensePanel.defense_id) &
        (DefenseScore.evaluator_id == DefensePanel.faculty_id)
    ).filter(DefenseScore.defense_id == defense_id).all()
    
    if not scores:
        return None
    
    weighted_sum = 0
    total_weight = 0
    
    for score, panel in scores:
        if panel.panel_role == 'external_examiner':
            weight = 0.4  # 40%
        else:
            weight = 0.2  # 20% each for internal examiners
        
        weighted_sum += score.total_score * weight
        total_weight += weight
    
    # Normalize if weights don't add up to 1.0
    overall_score = weighted_sum / total_weight if total_weight > 0 else 0
    
    return round(overall_score, 2)
```

**Result Determination:**
```python
def determine_defense_result(overall_score):
    """Determine pass/fail/conditional based on score"""
    if overall_score >= 60:
        return 'pass'
    elif overall_score >= 50:
        return 'conditional_pass'
    else:
        return 'fail'
```

---

### 4. POST /api/defenses/:id/complete
**Purpose:** Mark defense as completed (after all scores submitted)

**Business Logic:**
1. Verify all panel members submitted scores
2. Calculate overall score (weighted if final defense)
3. Determine result (pass/fail/conditional)
4. Update defense record:
   - `status = 'completed'`
   - `overall_score = calculated_score`
   - `result = determined_result`
5. Update milestone if passed:
   - Proposal Defense → "Proposal Defense Passed"
   - Initial Defense → "Initial Defense Passed"
   - Midterm Defense → "Midterm Defense Passed"
   - Final Defense → "Final Defense Passed"
6. Send result notifications to students

**Response:**
```json
{
    "success": true,
    "overall_score": 84.2,
    "result": "pass",
    "message": "Defense completed successfully"
}
```

---

### 5. GET /api/defenses/upcoming
**Purpose:** Get upcoming defenses (next 7 days)

**Query Parameters:**
- `user_id`: 5 (filter by panel member)
- `defense_type`: final (optional filter)

**Response:**
```json
{
    "success": true,
    "defenses": [
        {
            "defense_id": 156,
            "defense_type": "final",
            "scheduled_date": "2025-12-15T10:00:00",
            "group_id": 45,
            "project_title": "AI Medical Diagnosis System",
            "students": ["Muhammad Shawkat", "Muhammad Hamza"],
            "room_number": "D201",
            "your_role": "chair",
            "evaluation_submitted": false
        }
    ]
}
```

---

## Email Notifications

### 1. All Scores Submitted (To Coordinator)
**Subject:** Defense Evaluation Complete - Group {group_id}  
**Content:**
- Defense type
- Overall score
- Result (pass/fail/conditional)
- Individual scores
- Link to view details

### 2. Defense Result (To Students)
**Subject:** Defense Result - {defense_type}  
**Content:**
- Result (pass/fail/conditional)
- Overall score
- Panel feedback summary
- Next steps

### 3. Defense Reminder (To Panel Members - 24 hours before)
**Subject:** Reminder: Defense Tomorrow  
**Content:**
- Defense details
- Student names and project
- Documents to review
- Evaluation form link

---

## Testing Checklist

- [ ] Panel members can submit scores
- [ ] Score validation works (within ranges)
- [ ] Total score calculated correctly
- [ ] Equal weighting works (proposal/initial/midterm)
- [ ] Weighted scoring works (final defense)
- [ ] External examiner gets 40% weight
- [ ] Result determination works (pass/fail/conditional)
- [ ] Milestone updated on pass
- [ ] All evaluators must submit before completion
- [ ] Email notifications sent
- [ ] Upcoming defenses filtered correctly

---

# ═══════════════════════════════════════════════════════════════════
# PHASE 9: FINAL GRADING & COMPLETION
# ═══════════════════════════════════════════════════════════════════
# USER FLOW: CHAPTER 15 - Final Grading & Graduation
# ═══════════════════════════════════════════════════════════════════

## Overview
Coordinator compiles final grades from all components, assigns letter grades, and generates completion certificates.

**Corresponds to User Flow:**
- Chapter 15: Dr. Tamim compiles final grades (June 5, 2026)
- Grade components: Proposal Defense (10%), SRS (10%), Supervisor (20%), Initial (10%), Midterm (15%), Final (25%), Thesis (10%)
- Ahmed's final score: 85.3/100 → Grade: A
- Certificate generation with QR code verification
- Congratulations email to students
- System marks FYP as completed

---

## Database Tables

### Table 18: final_grades
**Purpose:** Store final grade compilation

```sql
CREATE TABLE final_grades (
    grade_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL UNIQUE,
    proposal_defense_score DECIMAL(5,2),
    srs_score DECIMAL(5,2),
    supervisor_evaluation_score DECIMAL(5,2),
    initial_defense_score DECIMAL(5,2),
    midterm_defense_score DECIMAL(5,2),
    final_defense_score DECIMAL(5,2),
    final_thesis_score DECIMAL(5,2),
    total_score DECIMAL(5,2),
    letter_grade VARCHAR(2),
    is_finalized BOOLEAN DEFAULT FALSE,
    finalized_at DATETIME,
    finalized_by INT,
    
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (finalized_by) REFERENCES users(user_id),
    INDEX idx_student (student_id)
) ENGINE=InnoDB;
```

**Grade Components & Weights:**
- Proposal Defense: 10%
- SRS Document: 10%
- Supervisor Evaluation: 20%
- Initial Defense: 10%
- Midterm Defense: 15%
- Final Defense: 25%
- Final Thesis: 10%
- **Total: 100%**

---

## API Endpoints

### 1. GET /api/coordinator/grades
**Purpose:** Get all student grades for compilation

**Response:**
```json
{
    "success": true,
    "grades": [
        {
            "student_id": 123,
            "student_name": "Muhammad Shawkat",
            "registration_number": "01-111-191-001",
            "group_id": 45,
            "project_title": "AI Medical Diagnosis System",
            "components": {
                "proposal_defense": 85,
                "srs": 90,
                "supervisor_evaluation": 80,
                "initial_defense": 75,
                "midterm_defense": 82,
                "final_defense": 88,
                "final_thesis": 85
            },
            "total_score": 83.8,
            "letter_grade": "B+",
            "is_complete": true,
            "is_finalized": false
        }
    ],
    "statistics": {
        "total_students": 50,
        "completed": 48,
        "incomplete": 2,
        "average_score": 78.5,
        "grade_distribution": {
            "A": 12,
            "B+": 18,
            "B": 10,
            "C+": 5,
            "C": 3,
            "F": 0
        }
    }
}
```

---

### 2. POST /api/grades/calculate
**Purpose:** Calculate final grade for a student

**Request Body:**
```json
{
    "student_id": 123
}
```

**Business Logic:**
```python
def calculate_final_grade(student_id):
    """Calculate weighted final grade"""
    student = Student.query.get(student_id)
    group_id = student.group_id
    
    # Get all component scores
    proposal_defense = get_defense_score(group_id, 'proposal')
    srs_score = get_srs_score(group_id)
    supervisor_eval = get_supervisor_evaluation(group_id)
    initial_defense = get_defense_score(group_id, 'initial')
    midterm_defense = get_defense_score(group_id, 'midterm')
    final_defense = get_defense_score(group_id, 'final')
    final_thesis = get_thesis_score(group_id)
    
    # Check if all components exist
    if None in [proposal_defense, srs_score, supervisor_eval, 
                initial_defense, midterm_defense, final_defense, final_thesis]:
        return None, "Missing grade components"
    
    # Calculate weighted total
    total_score = (
        proposal_defense * 0.10 +
        srs_score * 0.10 +
        supervisor_eval * 0.20 +
        initial_defense * 0.10 +
        midterm_defense * 0.15 +
        final_defense * 0.25 +
        final_thesis * 0.10
    )
    
    # Assign letter grade
    letter_grade = assign_letter_grade(total_score)
    
    # Create or update final_grades record
    grade = FinalGrade.query.filter_by(student_id=student_id).first()
    if not grade:
        grade = FinalGrade(student_id=student_id)
    
    grade.proposal_defense_score = proposal_defense
    grade.srs_score = srs_score
    grade.supervisor_evaluation_score = supervisor_eval
    grade.initial_defense_score = initial_defense
    grade.midterm_defense_score = midterm_defense
    grade.final_defense_score = final_defense
    grade.final_thesis_score = final_thesis
    grade.total_score = round(total_score, 2)
    grade.letter_grade = letter_grade
    
    db.session.add(grade)
    db.session.commit()
    
    return grade, None

def assign_letter_grade(score):
    """Assign letter grade based on score"""
    if score >= 85:
        return 'A'
    elif score >= 80:
        return 'B+'
    elif score >= 75:
        return 'B'
    elif score >= 70:
        return 'C+'
    elif score >= 65:
        return 'C'
    else:
        return 'F'
```

**Response:**
```json
{
    "success": true,
    "grade": {
        "student_id": 123,
        "total_score": 83.8,
        "letter_grade": "B+",
        "components": {
            "proposal_defense": 85,
            "srs": 90,
            "supervisor_evaluation": 80,
            "initial_defense": 75,
            "midterm_defense": 82,
            "final_defense": 88,
            "final_thesis": 85
        }
    }
}
```

---

### 3. PUT /api/grades/:studentId
**Purpose:** Manually adjust grade component (if needed)

**Request Body:**
```json
{
    "student_id": 123,
    "component": "supervisor_evaluation",
    "score": 85,
    "reason": "Adjusted based on additional work completed"
}
```

**Business Logic:**
1. Validate component name
2. Validate score (0-100)
3. Update component score
4. Recalculate total score
5. Reassign letter grade
6. Log adjustment in audit_logs

---

### 4. POST /api/grades/finalize
**Purpose:** Finalize all grades (lock for changes)

**Request Body:**
```json
{
    "coordinator_id": 3,
    "semester": "Fall2025"
}
```

**Business Logic:**
1. Validate all students have complete grades
2. For each student:
   - Set `is_finalized = TRUE`
   - Set `finalized_at = NOW()`
   - Set `finalized_by = coordinator_id`
3. Generate PDF certificates for passing students
4. Send completion emails to all students
5. Archive FYP records
6. Update student status to 'completed'

**Response:**
```json
{
    "success": true,
    "message": "Grades finalized for 50 students",
    "statistics": {
        "total_finalized": 50,
        "passed": 48,
        "failed": 2
    }
}
```

---

### 5. GET /api/grades/:studentId/certificate
**Purpose:** Generate completion certificate PDF

**Certificate Content:**
- University logo and header
- Student name and registration number
- Project title
- Final grade (letter and numerical)
- Completion date
- Coordinator signature
- QR code for verification

**Implementation:**
```python
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
import qrcode
from io import BytesIO

def generate_certificate(student_id):
    """Generate PDF certificate"""
    student = Student.query.get(student_id)
    grade = FinalGrade.query.filter_by(student_id=student_id).first()
    
    if not grade or not grade.is_finalized:
        return None, "Grade not finalized"
    
    # Create PDF
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Header
    c.setFont("Helvetica-Bold", 24)
    c.drawCentredString(width/2, height - 1.5*inch, "BAHRIA UNIVERSITY")
    
    c.setFont("Helvetica", 16)
    c.drawCentredString(width/2, height - 2*inch, "Final Year Project Completion Certificate")
    
    # Student Info
    c.setFont("Helvetica", 12)
    y = height - 3*inch
    c.drawString(1.5*inch, y, f"Student Name: {student.first_name} {student.last_name}")
    y -= 0.5*inch
    c.drawString(1.5*inch, y, f"Registration Number: {student.registration_number}")
    y -= 0.5*inch
    c.drawString(1.5*inch, y, f"Project Title: {student.project_title}")
    y -= 0.5*inch
    c.drawString(1.5*inch, y, f"Final Grade: {grade.letter_grade} ({grade.total_score}%)")
    y -= 0.5*inch
    c.drawString(1.5*inch, y, f"Completion Date: {grade.finalized_at.strftime('%B %d, %Y')}")
    
    # QR Code for verification
    qr_data = f"https://fyp.bahria.edu.pk/verify/{student_id}/{grade.grade_id}"
    qr = qrcode.make(qr_data)
    qr_buffer = BytesIO()
    qr.save(qr_buffer, format='PNG')
    qr_buffer.seek(0)
    
    c.drawImage(qr_buffer, width - 2.5*inch, 1*inch, width=1.5*inch, height=1.5*inch)
    
    # Signature
    c.drawString(1.5*inch, 1.5*inch, "FYP Coordinator")
    c.line(1.5*inch, 1.4*inch, 3.5*inch, 1.4*inch)
    
    c.save()
    buffer.seek(0)
    
    return buffer, None
```

---

### 6. POST /api/grades/export
**Purpose:** Export grades to Excel/CSV

**Request Body:**
```json
{
    "format": "excel",
    "semester": "Fall2025"
}
```

**Response:** Excel file download with all grades

---

## Email Notifications

### 1. Grade Finalized (To Students - Pass)
**Subject:** Congratulations! FYP Completed  
**Content:**
- Completion confirmation
- Final grade (letter and numerical)
- Certificate download link
- Graduation information

### 2. Grade Finalized (To Students - Fail)
**Subject:** FYP Result Notification  
**Content:**
- Result notification
- Final score
- Feedback and recommendations
- Retake information

---

## Testing Checklist

- [ ] Grade calculation works correctly
- [ ] All component weights applied (10%, 10%, 20%, 10%, 15%, 25%, 10%)
- [ ] Letter grade assignment correct
- [ ] Missing components detected
- [ ] Manual adjustments work
- [ ] Audit log created for adjustments
- [ ] Grade finalization works
- [ ] Finalized grades locked (cannot change)
- [ ] Certificates generated correctly
- [ ] QR code verification works
- [ ] Export to Excel works
- [ ] Email notifications sent
- [ ] Grade distribution calculated

---

# ADDITIONAL SYSTEM TABLES

## Notifications System

### Table 19: notifications
**Purpose:** In-app notifications for users

```sql
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    related_entity_type VARCHAR(50),
    related_entity_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;
```

**API Endpoints:**

#### GET /api/notifications
```json
{
    "success": true,
    "notifications": [
        {
            "notification_id": 789,
            "title": "Proposal Approved",
            "message": "Your proposal has been approved by the coordinator",
            "type": "success",
            "is_read": false,
            "created_at": "2025-12-03T10:00:00"
        }
    ],
    "unread_count": 5
}
```

#### POST /api/notifications/:id/read
Mark notification as read

---

### Table 20: email_logs
**Purpose:** Track all sent emails

```sql
CREATE TABLE email_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    email_type VARCHAR(50),
    status ENUM('sent', 'failed', 'pending') DEFAULT 'pending',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    error_message TEXT,
    
    INDEX idx_recipient (recipient_email),
    INDEX idx_status (status)
) ENGINE=InnoDB;
```

---

### Table 21: audit_logs
**Purpose:** System activity audit trail

```sql
CREATE TABLE audit_logs (
    log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    old_value TEXT,
    new_value TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_user (user_id),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;
```

**Logged Actions:**
- User login/logout
- Proposal submission/approval/rejection
- Defense scheduling/completion
- Grade modifications
- Supervisor assignments
- Document uploads

---

## System Settings

### Table 22: system_settings
**Purpose:** Configurable system parameters

```sql
CREATE TABLE system_settings (
    setting_id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_key (setting_key)
) ENGINE=InnoDB;
```

**Example Settings:**
```sql
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('max_group_size', '3', 'Maximum students per group'),
('min_meetings_required', '10', 'Minimum supervisor meetings'),
('proposal_deadline_days', '30', 'Days to complete proposal evaluation'),
('max_supervision_load', '5', 'Maximum groups per supervisor'),
('plagiarism_threshold', '25', 'Maximum acceptable plagiarism percentage'),
('passing_score', '60', 'Minimum score to pass'),
('max_proposal_revisions', '2', 'Maximum proposal revision attempts');
```

---

# DATABASE RELATIONSHIPS & CONSTRAINTS

## Foreign Key Relationships

```sql
-- User relationships
ALTER TABLE students ADD CONSTRAINT fk_students_users 
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE;

ALTER TABLE faculty ADD CONSTRAINT fk_faculty_users 
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE;

ALTER TABLE coordinators ADD CONSTRAINT fk_coordinators_users 
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE;

-- Proposal relationships
ALTER TABLE proposals ADD CONSTRAINT fk_proposals_approved_by 
    FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL;

ALTER TABLE proposal_evaluations ADD CONSTRAINT fk_evaluations_proposals 
    FOREIGN KEY (proposal_id) REFERENCES proposals(proposal_id) ON DELETE CASCADE;

ALTER TABLE proposal_evaluations ADD CONSTRAINT fk_evaluations_faculty 
    FOREIGN KEY (evaluator_id) REFERENCES faculty(faculty_id) ON DELETE CASCADE;

-- Defense relationships
ALTER TABLE defenses ADD CONSTRAINT fk_defenses_groups 
    FOREIGN KEY (group_id) REFERENCES students(group_id) ON DELETE CASCADE;

ALTER TABLE defense_panels ADD CONSTRAINT fk_panels_defenses 
    FOREIGN KEY (defense_id) REFERENCES defenses(defense_id) ON DELETE CASCADE;

ALTER TABLE defense_panels ADD CONSTRAINT fk_panels_faculty 
    FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id) ON DELETE CASCADE;

ALTER TABLE defense_scores ADD CONSTRAINT fk_scores_defenses 
    FOREIGN KEY (defense_id) REFERENCES defenses(defense_id) ON DELETE CASCADE;

-- Supervision relationships
ALTER TABLE supervision_assignments ADD CONSTRAINT fk_supervision_groups 
    FOREIGN KEY (group_id) REFERENCES students(group_id) ON DELETE CASCADE;

ALTER TABLE supervision_assignments ADD CONSTRAINT fk_supervision_faculty 
    FOREIGN KEY (supervisor_id) REFERENCES faculty(faculty_id) ON DELETE CASCADE;

ALTER TABLE logbook_entries ADD CONSTRAINT fk_logbook_assignments 
    FOREIGN KEY (assignment_id) REFERENCES supervision_assignments(assignment_id) ON DELETE CASCADE;

-- Document relationships
ALTER TABLE documents ADD CONSTRAINT fk_documents_users 
    FOREIGN KEY (uploaded_by) REFERENCES users(user_id) ON DELETE CASCADE;

ALTER TABLE document_versions ADD CONSTRAINT fk_versions_documents 
    FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE;

ALTER TABLE plagiarism_reports ADD CONSTRAINT fk_plagiarism_documents 
    FOREIGN KEY (document_id) REFERENCES documents(document_id) ON DELETE CASCADE;
```

---

## Indexes for Performance

```sql
-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Student indexes
CREATE INDEX idx_students_registration ON students(registration_number);
CREATE INDEX idx_students_group ON students(group_id);
CREATE INDEX idx_students_eligible ON students(is_eligible_fyp);

-- Proposal indexes
CREATE INDEX idx_proposals_group ON proposals(group_id);
CREATE INDEX idx_proposals_status ON proposals(status);
CREATE INDEX idx_proposals_submission_date ON proposals(submission_date);

-- Defense indexes
CREATE INDEX idx_defenses_group_type ON defenses(group_id, defense_type);
CREATE INDEX idx_defenses_date ON defenses(scheduled_date);
CREATE INDEX idx_defenses_status ON defenses(status);

-- Supervision indexes
CREATE INDEX idx_supervision_supervisor ON supervision_assignments(supervisor_id);
CREATE INDEX idx_supervision_status ON supervision_assignments(assignment_status);

-- Logbook indexes
CREATE INDEX idx_logbook_assignment ON logbook_entries(assignment_id);
CREATE INDEX idx_logbook_verified ON logbook_entries(is_verified);
CREATE INDEX idx_logbook_date ON logbook_entries(meeting_date);

-- Document indexes
CREATE INDEX idx_documents_group_type ON documents(group_id, document_type);
CREATE INDEX idx_documents_upload_date ON documents(upload_date);

-- Notification indexes
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at);
```

---

## Database Initialization Script

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS fyp_management 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE fyp_management;

-- Create all tables (in order of dependencies)
-- 1. Users table
CREATE TABLE users (...);

-- 2. Role-specific tables
CREATE TABLE students (...);
CREATE TABLE faculty (...);
CREATE TABLE coordinators (...);

-- 3. Proposal tables
CREATE TABLE proposals (...);
CREATE TABLE proposal_evaluations (...);
CREATE TABLE proposal_comments (...);

-- 4. Defense tables
CREATE TABLE defenses (...);
CREATE TABLE defense_panels (...);
CREATE TABLE defense_scores (...);

-- 5. Supervision tables
CREATE TABLE supervision_assignments (...);
CREATE TABLE logbook_entries (...);
CREATE TABLE milestone_tracking (...);
CREATE TABLE progress_reports (...);

-- 6. Document tables
CREATE TABLE documents (...);
CREATE TABLE document_versions (...);
CREATE TABLE plagiarism_reports (...);

-- 7. Grade tables
CREATE TABLE final_grades (...);

-- 8. System tables
CREATE TABLE notifications (...);
CREATE TABLE email_logs (...);
CREATE TABLE audit_logs (...);
CREATE TABLE system_settings (...);

-- Add all foreign keys
ALTER TABLE students ADD CONSTRAINT ...;
-- (all foreign key constraints)

-- Create all indexes
CREATE INDEX idx_users_email ON users(email);
-- (all indexes)

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('max_group_size', '3', 'Maximum students per group'),
('min_meetings_required', '10', 'Minimum supervisor meetings'),
('proposal_deadline_days', '30', 'Days to complete proposal evaluation'),
('max_supervision_load', '5', 'Maximum groups per supervisor'),
('plagiarism_threshold', '25', 'Maximum acceptable plagiarism percentage'),
('passing_score', '60', 'Minimum score to pass'),
('max_proposal_revisions', '2', 'Maximum proposal revision attempts');

-- Create default admin user
INSERT INTO users (email, password_hash, first_name, last_name, role, is_active) VALUES
('admin@bahria.edu.pk', '$2b$12$...', 'System', 'Administrator', 'admin', TRUE);
```

---

# DEPLOYMENT & CONFIGURATION

## Flask Application Setup (app.py)

```python
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_mail import Mail
from config import Config

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Initialize extensions
db = SQLAlchemy(app)
jwt = JWTManager(app)
mail = Mail(app)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Import routes
from routes import auth_routes, student_routes, supervisor_routes
from routes import coordinator_routes, proposal_routes, defense_routes
from routes import document_routes, logbook_routes

# Register blueprints
app.register_blueprint(auth_routes.bp, url_prefix='/api/auth')
app.register_blueprint(student_routes.bp, url_prefix='/api/students')
app.register_blueprint(supervisor_routes.bp, url_prefix='/api/supervision')
app.register_blueprint(coordinator_routes.bp, url_prefix='/api/coordinator')
app.register_blueprint(proposal_routes.bp, url_prefix='/api/proposals')
app.register_blueprint(defense_routes.bp, url_prefix='/api/defenses')
app.register_blueprint(document_routes.bp, url_prefix='/api/documents')
app.register_blueprint(logbook_routes.bp, url_prefix='/api/logbook')

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return {"error": "Resource not found"}, 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return {"error": "Internal server error"}, 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
```

---

## Configuration (config.py)

```python
import os
from datetime import timedelta

class Config:
    # Database
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL', 
        'mysql+pymysql://root:password@localhost/fyp_management')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # JWT
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    
    # File Upload
    UPLOAD_FOLDER = os.getenv('UPLOAD_FOLDER', './uploads')
    MAX_CONTENT_LENGTH = 10 * 1024 * 1024  # 10MB
    
    # Email
    MAIL_SERVER = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.getenv('MAIL_PORT', 587))
    MAIL_USE_TLS = True
    MAIL_USERNAME = os.getenv('MAIL_USERNAME')
    MAIL_PASSWORD = os.getenv('MAIL_PASSWORD')
    MAIL_DEFAULT_SENDER = os.getenv('MAIL_DEFAULT_SENDER', 'noreply@bahria.edu.pk')
    
    # External APIs
    TURNITIN_API_KEY = os.getenv('TURNITIN_API_KEY')
    TURNITIN_API_URL = os.getenv('TURNITIN_API_URL', 'https://api.turnitin.com/v1')
    GITHUB_API_TOKEN = os.getenv('GITHUB_API_TOKEN')
    
    # Cache
    CACHE_TYPE = 'simple'
    CACHE_DEFAULT_TIMEOUT = 3600  # 1 hour
```

---

## Requirements.txt

```txt
Flask==2.3.3
Flask-SQLAlchemy==3.0.5
Flask-JWT-Extended==4.5.2
Flask-CORS==4.0.0
Flask-Mail==0.9.1
PyMySQL==1.1.0
bcrypt==4.0.1
Werkzeug==2.3.7
marshmallow==3.20.1
APScheduler==3.10.4
requests==2.31.0
python-dotenv==1.0.0
reportlab==4.0.4
qrcode==7.4.2
Pillow==10.0.0
openpyxl==3.1.2
```

---

## Running the Application

### Development
```bash
# Install dependencies
pip install -r requirements.txt

# Set environment variables
export FLASK_APP=app.py
export FLASK_ENV=development

# Initialize database
python init_db.py

# Run application
flask run
```

### Production (using Gunicorn)
```bash
# Install Gunicorn
pip install gunicorn

# Run with Gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Using Docker
```dockerfile
FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5000", "app:app"]
```

---

## API Documentation

All API endpoints follow RESTful conventions:

**Base URL:** `http://localhost:5000/api`

**Authentication:** Bearer token in Authorization header
```
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc...
```

**Response Format:**
```json
{
    "success": true,
    "data": {...},
    "message": "Operation successful"
}
```

**Error Format:**
```json
{
    "success": false,
    "error": "Error message",
    "details": {...}
}
```

---

## Security Best Practices

1. **Password Security:**
   - Use bcrypt with 12 rounds
   - Never store plain text passwords
   - Enforce strong password policy

2. **JWT Tokens:**
   - Use strong secret key
   - Set appropriate expiration (24 hours)
   - Validate on every protected route

3. **File Uploads:**
   - Validate file types
   - Limit file sizes
   - Store outside web root
   - Generate unique filenames

4. **SQL Injection:**
   - Use SQLAlchemy ORM (parameterized queries)
   - Never concatenate user input in queries

5. **CORS:**
   - Configure allowed origins
   - Don't use wildcard (*) in production

6. **Rate Limiting:**
   - Implement rate limiting on login endpoint
   - Prevent brute force attacks

7. **Audit Logging:**
   - Log all critical operations
   - Track user actions
   - Monitor for suspicious activity

---

# IMPLEMENTATION ROADMAP

## Phase-by-Phase Development Order

### Week 1-2: Foundation (Phase 0)
**Tasks:**
- [ ] Set up Flask project structure
- [ ] Configure database connection
- [ ] Create user, student, faculty, coordinator tables
- [ ] Implement registration API
- [ ] Implement login API with JWT
- [ ] Implement role-based access control
- [ ] Set up email service
- [ ] Test authentication flow

**Deliverables:**
- Working authentication system
- User registration and login
- Role-based access control

---

### Week 3-4: Proposal Management (Phase 1)
**Tasks:**
- [ ] Create proposals, documents, plagiarism_reports tables
- [ ] Implement FYP registration API
- [ ] Implement group formation API
- [ ] Implement proposal submission API
- [ ] Implement document upload API
- [ ] Integrate Turnitin API for plagiarism
- [ ] Set up background task scheduler
- [ ] Test proposal submission flow

**Deliverables:**
- Students can register for FYP
- Students can form groups
- Students can submit proposals
- Automatic plagiarism checking

---

### Week 5-6: Evaluation System (Phase 2)
**Tasks:**
- [ ] Create proposal_evaluations, proposal_comments tables
- [ ] Implement panel assignment API
- [ ] Implement evaluation submission API
- [ ] Implement proposal approval/rejection API
- [ ] Implement revision request API
- [ ] Test evaluation workflow

**Deliverables:**
- Coordinator can assign panels
- Panel members can evaluate
- Coordinator can approve/reject proposals

---

### Week 7-8: Defense Scheduling (Phase 3)
**Tasks:**
- [ ] Create defenses, defense_panels, defense_scores tables
- [ ] Implement defense scheduling API
- [ ] Implement conflict detection logic
- [ ] Implement calendar file generation
- [ ] Test defense scheduling

**Deliverables:**
- Coordinator can schedule defenses
- Conflict detection works
- Calendar invitations sent

---

### Week 9-10: Supervisor Allocation (Phase 4)
**Tasks:**
- [ ] Create supervision_assignments table
- [ ] Implement auto-assignment algorithm
- [ ] Implement manual assignment API
- [ ] Test supervisor matching

**Deliverables:**
- Automatic supervisor assignment
- Manual assignment option
- Load balancing

---

### Week 11-12: SRS & Logbook (Phase 5-6)
**Tasks:**
- [ ] Create document_versions, logbook_entries tables
- [ ] Implement SRS upload with versioning
- [ ] Implement logbook entry creation
- [ ] Implement logbook verification
- [ ] Test document management

**Deliverables:**
- SRS version control
- Digital logbook system
- Supervisor verification

---

### Week 13-14: Progress & GitHub (Phase 7)
**Tasks:**
- [ ] Create milestone_tracking, progress_reports tables
- [ ] Implement progress calculation API
- [ ] Integrate GitHub API
- [ ] Implement commit analysis
- [ ] Test progress tracking

**Deliverables:**
- Real-time progress tracking
- GitHub integration
- Milestone tracking

---

### Week 15-16: Defense Evaluation (Phase 8)
**Tasks:**
- [ ] Implement defense score submission API
- [ ] Implement weighted score calculation
- [ ] Implement result determination
- [ ] Test all defense types

**Deliverables:**
- Panel members can submit scores
- Weighted scoring for final defense
- Pass/fail determination

---

### Week 17-18: Final Grading (Phase 9)
**Tasks:**
- [ ] Create final_grades table
- [ ] Implement grade calculation API
- [ ] Implement grade finalization
- [ ] Implement certificate generation
- [ ] Test complete grading workflow

**Deliverables:**
- Final grade compilation
- Certificate generation
- Grade export functionality

---

### Week 19-20: Testing & Deployment
**Tasks:**
- [ ] Integration testing
- [ ] Performance testing
- [ ] Security audit
- [ ] Documentation
- [ ] Deployment setup
- [ ] Production deployment

**Deliverables:**
- Fully tested system
- Production deployment
- Complete documentation

---

## Testing Strategy

### Unit Tests
- Test individual functions
- Test database operations
- Test validation logic
- Test calculations

### Integration Tests
- Test API endpoints
- Test authentication flow
- Test complete workflows
- Test external API integrations

### Performance Tests
- Load testing (100+ concurrent users)
- Database query optimization
- API response time (<200ms)
- File upload performance

### Security Tests
- SQL injection prevention
- XSS prevention
- Authentication bypass attempts
- File upload vulnerabilities
- Rate limiting

---

## Monitoring & Maintenance

### Logging
- Application logs (errors, warnings)
- Access logs (API requests)
- Audit logs (user actions)
- Performance logs (slow queries)

### Monitoring
- Server uptime
- Database performance
- API response times
- Error rates
- User activity

### Backup Strategy
- Daily database backups
- Weekly full backups
- Document storage backups
- Backup retention (30 days)

---

## Support & Documentation

### API Documentation
- Swagger/OpenAPI specification
- Endpoint descriptions
- Request/response examples
- Authentication guide

### User Guides
- Student guide
- Supervisor guide
- Coordinator guide
- Admin guide

### Developer Documentation
- Setup instructions
- Database schema
- Code structure
- Deployment guide

---

# CONCLUSION

This backend implementation guide provides a complete, phase-wise approach to building the FYP Management System. Each phase is independent and can be developed incrementally, allowing for testing and validation before moving to the next phase.

**Key Features:**
✓ Complete database schema with 22 tables
✓ 50+ API endpoints covering all functionality
✓ JWT-based authentication and authorization
✓ Automatic plagiarism detection
✓ Intelligent supervisor matching algorithm
✓ GitHub integration for code tracking
✓ Real-time progress monitoring
✓ Automated email notifications
✓ Digital logbook with signatures
✓ Comprehensive grading system
✓ PDF certificate generation

**Technology Stack:**
- Python Flask (Backend framework)
- MySQL (Database)
- JWT (Authentication)
- Turnitin API (Plagiarism detection)
- GitHub API (Code tracking)
- Flask-Mail (Email notifications)

The system is designed to match the React.js frontend exactly, ensuring seamless integration between frontend and backend components.

---

---

# QUICK REFERENCE: PHASE TO USER FLOW MAPPING

This backend implementation guide is designed to match exactly with the user flow story. Use this reference to understand which phase you're implementing:

| Phase | Backend Implementation | User Flow Story | Key Characters | Timeline |
|-------|----------------------|-----------------|----------------|----------|
| **Phase 0** | Authentication & User Management | Chapter 1 | Ahmed, Sara, Hassan register | September 2025 |
| **Phase 1** | Proposal Submission & Plagiarism | Chapter 2 | Students write proposal | October 1, 2025 |
| **Phase 2** | Panel Assignment & Evaluation | Chapters 3-4 | Dr. Tamim, Dr. Ayesha, Dr. Bilal, Dr. Fatima | October 2-8, 2025 |
| **Phase 3** | Defense Scheduling | Chapters 5-6 | Defense scheduled and executed | October 9-25, 2025 |
| **Phase 4** | Supervisor Allocation | Chapter 7 | Dr. Amna assigned (92% match) | October 28, 2025 |
| **Phase 5** | SRS Development | Chapter 8 | SRS document creation | November 2025 |
| **Phase 6** | Logbook Management | Chapters 8-10 | Weekly meetings documented | Nov 2025 - May 2026 |
| **Phase 7** | Progress & GitHub | Chapter 10 | Code commits tracked | Nov 2025 - May 2026 |
| **Phase 8** | Defense Sessions | Chapters 11, 12, 14 | Initial, Midterm, Final defenses | Jan, Mar, May 2026 |
| **Phase 9** | Final Grading | Chapter 15 | Ahmed gets Grade A (85.3%) | June 2026 |

---

## IMPLEMENTATION CHECKLIST

Use this checklist to track your progress:

### Phase 0: Authentication ✓
- [ ] User registration with validation
- [ ] Password hashing (bcrypt)
- [ ] JWT token generation
- [ ] Login authentication
- [ ] Eligibility check (CGPA >= 2.5, Semester >= 7)
- [ ] Group formation (max 3 students)
- [ ] Role-based access control

### Phase 1: Proposal Submission ✓
- [ ] Proposal draft mode (auto-save every 30 seconds)
- [ ] PDF upload (max 10MB)
- [ ] File validation and checksum
- [ ] Turnitin API integration
- [ ] Plagiarism score calculation
- [ ] Coordinator notification

### Phase 2: Panel Assignment ✓
- [ ] Panel member selection (2-3 faculty)
- [ ] Email notifications with PDF attachments
- [ ] Evaluation form (6 criteria, total 100 points)
- [ ] Average score calculation
- [ ] Approval/rejection workflow

### Phase 3: Defense Scheduling ✓
- [ ] Calendar-based scheduling
- [ ] Conflict detection (room, panel, students)
- [ ] ICS calendar file generation
- [ ] Email notifications to all participants
- [ ] Defense score submission
- [ ] Pass/fail determination (>= 60)

### Phase 4: Supervisor Allocation ✓
- [ ] Auto-assignment algorithm
- [ ] Keyword matching (project vs expertise)
- [ ] Match score calculation (0-100%)
- [ ] Load balancing (max 5 groups per faculty)
- [ ] Email notifications

### Phase 5: SRS Development ✓
- [ ] Document upload with versioning
- [ ] Version history tracking
- [ ] Supervisor approval workflow
- [ ] Plagiarism check on SRS

### Phase 6: Logbook Management ✓
- [ ] Meeting entry creation
- [ ] Digital signature capture
- [ ] Supervisor verification
- [ ] Meeting counter (min 10 required)
- [ ] Action items tracking

### Phase 7: Progress Tracking ✓
- [ ] Milestone tracking (10 milestones)
- [ ] Progress percentage calculation
- [ ] GitHub API integration
- [ ] Commit analysis by contributor
- [ ] Timeline visualization data

### Phase 8: Defense Sessions ✓
- [ ] Initial defense scoring
- [ ] Midterm defense scoring
- [ ] Final defense with external examiner
- [ ] Weighted scoring (external 40%, internal 20% each)
- [ ] Result notifications

### Phase 9: Final Grading ✓
- [ ] Grade component compilation
- [ ] Weighted total calculation
- [ ] Letter grade assignment (A, B+, B, C+, C, F)
- [ ] Certificate generation with QR code
- [ ] Completion emails

---

## TESTING WITH USER FLOW SCENARIOS

When testing your backend, use these exact scenarios from the user flow:

**Test Scenario 1: Ahmed's Registration**
- Email: 01-131192-036@student.bahria.edu.pk
- CGPA: 3.2 (should be eligible ✓)
- Semester: 7 (should be eligible ✓)
- Expected: Account created, marked eligible

**Test Scenario 2: Proposal Submission**
- Group: GRP-2025-001
- Title: "AI-Powered Disease Diagnosis System using Medical Imaging"
- PDF: 8.5 MB (should pass ✓)
- Expected: Turnitin check triggered, coordinator notified

**Test Scenario 3: Panel Evaluation**
- Dr. Ayesha: 88/100
- Dr. Bilal: 85/100
- Dr. Fatima: 90/100
- Expected Average: 87.67/100

**Test Scenario 4: Supervisor Matching**
- Project keywords: AI, Machine Learning, Healthcare, Deep Learning
- Dr. Amna expertise: AI, Machine Learning, Neural Networks, Computer Vision
- Expected Match: 92%

**Test Scenario 5: Logbook Entry**
- Meeting date: November 1, 2025
- Duration: 60 minutes
- Discussion: 587 characters
- Expected: Entry created, awaiting verification

**Test Scenario 6: Final Grade**
- Proposal Defense: 87 (10%)
- SRS: 90 (10%)
- Supervisor: 85 (20%)
- Initial Defense: 88 (10%)
- Midterm Defense: 86 (15%)
- Final Defense: 84 (25%)
- Thesis: 88 (10%)
- Expected Total: 85.3 → Grade A

---

**Document Version:** 1.0  
**Last Updated:** December 3, 2025  
**Authors:** Muhammad Shawkat & Muhammad Hamza  
**Aligned With:** FYP_Complete_User_Flow_Story.md  
**Contact:** For questions or clarifications, refer to the original FYP_System_SRS.md document.

---

**END OF BACKEND IMPLEMENTATION GUIDE**
