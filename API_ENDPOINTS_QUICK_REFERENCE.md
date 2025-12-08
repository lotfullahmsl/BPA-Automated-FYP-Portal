# API Endpoints Quick Reference
# Complete API Mapping for FYP Management System

**Quick lookup table for all frontend pages and their backend APIs**

---

## 📊 COMPLETE API MAPPING TABLE

| # | Frontend Page | Route | Backend API Endpoint | Method | Database Tables | Status |
|---|--------------|-------|---------------------|--------|----------------|--------|
| **AUTHENTICATION** |
| 1 | Login | `/login` | `/api/auth/login` | POST | users | ✅ |
| 2 | Register | `/register` | `/api/auth/register` | POST | users, students, faculty | ✅ |
| **STUDENT MODULE** |
| 3 | Student Dashboard | `/student/dashboard` | `/api/students/:id/dashboard` | GET | students, proposals, supervisions, meetings | 🔄 |
| 4 | Proposal Submit | `/student/proposal/submit` | `/api/proposals` | POST | proposals | ✅ |
| 4a | - Upload Document | - | `/api/documents/upload` | POST | documents | ✅ |
| 4b | - Check Plagiarism | - | `/api/turnitin/check` | POST | plagiarism_reports | ✅ |
| 5 | Proposal Status | `/student/proposal/status` | `/api/proposals/group/:groupId` | GET | proposals, proposal_evaluations | ✅ |
| 6 | Defense Schedule | `/student/defense` | `/api/defenses/student/:studentId` | GET | proposal_defenses, defense_panels | ✅ |
| 7 | Logbook | `/student/logbook` | `/api/logbook/entries` | POST/GET | meetings | ✅ |
| 8 | Progress Tracking | `/student/progress` | `/api/students/:id/progress` | GET | milestones, progress_reports | ✅ |
| 9 | Documents | `/student/documents` | `/api/documents/group/:groupId` | GET | documents, document_versions | ✅ |
| **SUPERVISOR MODULE** |
| 10 | Supervisor Dashboard | `/supervisor/dashboard` | `/api/supervision/supervisor/:id/dashboard` | GET | supervisions, students, proposals | 🔄 |
| 11 | My Students | `/supervisor/students` | `/api/supervision/supervisor/:id/students` | GET | supervisions, students | ✅ |
| 12 | Logbook Review | `/supervisor/logbook` | `/api/logbook/supervisor/:id` | GET | meetings | ✅ |
| 12a | - Verify Entry | - | `/api/logbook/entries/:id/verify` | POST | meetings | ✅ |
| 13 | Meetings | `/supervisor/meetings` | `/api/meetings` | POST/GET/PUT | meetings | ✅ |
| 14 | Evaluations List | `/supervisor/evaluate` | `/api/supervisor/evaluations/pending` | GET | proposals, supervisions | ✅ |
| 15 | Evaluation Form | `/supervisor/evaluate/:id` | `/api/proposals/:id/evaluate` | POST | proposal_evaluations | ✅ |
| **COORDINATOR MODULE** |
| 16 | Coordinator Dashboard | `/coordinator/dashboard` | `/api/coordinator/statistics` | GET | All tables | 🔄 |
| 17 | Proposal Management | `/coordinator/proposals` | `/api/proposals` | GET | proposals, proposal_evaluations | ✅ |
| 17a | - Assign Panel | - | `/api/proposals/:id/panels` | POST | defense_panels | ✅ |
| 17b | - Approve Proposal | - | `/api/proposals/:id/approve` | POST | proposals | ✅ |
| 17c | - Reject Proposal | - | `/api/proposals/:id/reject` | POST | proposals | ✅ |
| 18 | Defense Management | `/coordinator/defenses` | `/api/defenses` | POST/GET/PUT | proposal_defenses, defense_panels | ✅ |
| 19 | Supervisor Allocation | `/coordinator/allocation` | `/api/supervision/auto-assign` | POST | supervisions, faculty | ✅ |
| 19a | - Get Unassigned | - | `/api/students?unassigned=true` | GET | students | ✅ |
| 19b | - Get Available Faculty | - | `/api/faculty?available=true` | GET | faculty | ✅ |
| 20 | Grade Management | `/coordinator/grades` | `/api/coordinator/grades` | GET | final_grades | ✅ |
| 20a | - Calculate Grades | - | `/api/grades/calculate` | POST | final_grades | ✅ |
| 20b | - Finalize Grades | - | `/api/grades/finalize` | POST | final_grades | ✅ |
| **PANEL MEMBER MODULE** |
| 21 | Panel Dashboard | `/panel/dashboard` | `/api/panel/dashboard` | GET | defense_panels, proposal_defenses | 🔄 |
| 22 | Assigned Defenses | `/panel/defenses` | `/api/panel/defenses` | GET | defense_panels, proposal_defenses | ✅ |
| 23 | Evaluations List | `/panel/evaluations` | `/api/panel/evaluations/pending` | GET | defense_evaluations | ✅ |
| 24 | Defense Evaluation | `/panel/evaluations/:id` | `/api/defenses/:id/scores` | POST | defense_evaluations | ✅ |
| 25 | Proposal Review | `/panel/proposals` | `/api/panel/proposals` | GET | proposals | ✅ |
| 25a | - Submit Evaluation | - | `/api/proposals/:id/evaluate` | POST | proposal_evaluations | ✅ |

**Legend:**
- ✅ = Backend API exists and tested
- 🔄 = Dashboard/aggregation endpoint (needs implementation)
- 📝 = Needs additional work

---

## 🔑 AUTHENTICATION HEADERS

All authenticated requests must include:
```javascript
headers: {
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
}
```

---

## 📋 DATABASE TABLE USAGE BY MODULE

### Student Module
- **Primary:** students, proposals, documents
- **Secondary:** supervisions, meetings, milestones, progress_reports
- **Read-only:** faculty, proposal_defenses

### Supervisor Module
- **Primary:** supervisions, meetings, proposal_evaluations
- **Secondary:** students, proposals, milestones
- **Read-only:** faculty, users

### Coordinator Module
- **Primary:** proposals, proposal_defenses, defense_panels, supervisions, final_grades
- **Secondary:** students, faculty, proposal_evaluations, defense_evaluations
- **Read-only:** All tables (for statistics)

### Panel Member Module
- **Primary:** defense_panels, proposal_evaluations, defense_evaluations
- **Secondary:** proposal_defenses, proposals
- **Read-only:** students, faculty

---

## 🎯 CRITICAL INTEGRATION POINTS

### 1. Proposal Workflow
```
Student Submit → Coordinator Assign Panel → Panel Evaluate → Coordinator Approve
```
**APIs:** `/api/proposals` → `/api/proposals/:id/panels` → `/api/proposals/:id/evaluate` → `/api/proposals/:id/approve`

### 2. Defense Workflow
```
Coordinator Schedule → Panel Members Invited → Defense Held → Panel Evaluate → Grades Calculated
```
**APIs:** `/api/defenses` → `/api/defenses/:id/panels` → `/api/defenses/:id/scores` → `/api/grades/calculate`

### 3. Supervision Workflow
```
Coordinator Assign → Supervisor Meets Students → Logbook Verified → Progress Tracked
```
**APIs:** `/api/supervision/assignments` → `/api/meetings` → `/api/logbook/entries/:id/verify` → `/api/students/:id/progress`

### 4. Grading Workflow
```
All Defenses Complete → Supervisor Evaluation → Coordinator Calculate → Finalize Grades
```
**APIs:** `/api/defenses/:id/scores` → `/api/proposals/:id/evaluate` → `/api/grades/calculate` → `/api/grades/finalize`

---

## 🚀 INTEGRATION PRIORITY ORDER

### Phase 1: Authentication (Week 1)
1. Login Page
2. Register Page
3. Token management
4. Role-based routing

### Phase 2: Student Module (Week 2-3)
1. Student Dashboard
2. Proposal Submit (with file upload & plagiarism)
3. Proposal Status
4. Defense Schedule
5. Logbook
6. Progress Tracking
7. Documents

### Phase 3: Supervisor Module (Week 4)
1. Supervisor Dashboard
2. My Students
3. Logbook Review
4. Meetings
5. Evaluations

### Phase 4: Coordinator Module (Week 5-6)
1. Coordinator Dashboard
2. Proposal Management
3. Defense Management
4. Supervisor Allocation
5. Grade Management

### Phase 5: Panel Member Module (Week 7)
1. Panel Dashboard
2. Assigned Defenses
3. Evaluations List
4. Defense Evaluation
5. Proposal Review

### Phase 6: Testing & Polish (Week 8)
1. End-to-end testing
2. Bug fixes
3. Performance optimization
4. UI/UX improvements

---

## 📝 NOTES FOR INTEGRATION

### File Uploads
- Use `FormData` for file uploads
- Backend expects `multipart/form-data`
- Max file size: 10MB for proposals, 50MB for thesis

### Pagination
- Dashboard endpoints support `?page=1&limit=10`
- Default limit: 20 items

### Filtering
- Most list endpoints support `?status=`, `?type=`, `?date_from=`, `?date_to=`

### Sorting
- Use `?sort_by=created_at&order=desc`

### Real-time Updates
- Consider WebSocket for notifications
- Polling interval: 30 seconds for dashboards

---

**Last Updated:** December 8, 2025  
**Total Endpoints:** 50+  
**Total Pages:** 22  
**Integration Status:** Ready to Begin

