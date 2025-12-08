# Frontend-Backend Integration Guide
# FYP Management System - Complete API Integration Manual

**Version:** 1.0  
**Date:** December 8, 2025  
**Purpose:** Step-by-step guide for connecting all 22 frontend pages to backend APIs

---

## 📋 TABLE OF CONTENTS

1. [Integration Overview](#integration-overview)
2. [Authentication Flow](#authentication-flow)
3. [Student Module Integration](#student-module-integration)
4. [Supervisor Module Integration](#supervisor-module-integration)
5. [Coordinator Module Integration](#coordinator-module-integration)
6. [Panel Member Module Integration](#panel-member-module-integration)
7. [API Service Layer](#api-service-layer)
8. [Error Handling](#error-handling)
9. [Testing Checklist](#testing-checklist)

---

## 🎯 INTEGRATION OVERVIEW

### System Architecture
```
Frontend (React)  ←→  Backend (Flask)  ←→  Database (MySQL)
Port: 5173            Port: 5000            Port: 3306
```

### Core Principles
1. **Token-Based Authentication**: JWT tokens for all authenticated requests
2. **RESTful APIs**: Standard HTTP methods (GET, POST, PUT, DELETE)
3. **JSON Communication**: All data exchanged in JSON format
4. **Error Handling**: Consistent error response structure
5. **Loading States**: Show loading indicators during API calls
6. **Validation**: Client-side + Server-side validation

### Base Configuration
```javascript
// frontend/src/config/api.js
export const API_BASE_URL = 'http://localhost:5000/api';
export const getAuthHeader = () => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`,
  'Content-Type': 'application/json'
});
```

---

## 🔐 AUTHENTICATION FLOW

### Phase 0: Authentication & User Management

#### 1. Register Page → `/api/auth/register`

**Database Tables:** `users`, `students`, `faculty`

**Frontend Page:** `frontend/src/pages/Register.jsx`

**API Endpoint:** `POST /api/auth/register`

**Request Payload:**
```javascript
// For Students
{
  email: "ahmed@bahria.edu.pk",
  password: "SecurePass123",
  first_name: "Ahmed",
  last_name: "Ali",
  role: "student",
  registration_number: "BCS-19-001",
  program: "BS Software Engineering",
  semester: 7,
  cgpa: 3.2
}

// For Faculty (Supervisor/Panel Member/Coordinator)
{
  email: "dr.amna@bahria.edu.pk",
  password: "SecurePass123",
  first_name: "Amna",
  last_name: "Tariq",
  role: "supervisor",
  employee_id: "FAC-2020-045",
  designation: "Assistant Professor",
  department: "Computer Science",
  expertise_areas: ["AI", "Machine Learning"]
}
```

**Response:**
```javascript
{
  success: true,
  message: "Registration successful",
  user: {
    user_id: 1,
    email: "ahmed@bahria.edu.pk",
    role: "student",
    full_name: "Ahmed Ali"
  }
}
```

**Integration Steps:**
1. Validate form data on frontend
2. Send POST request to `/api/auth/register`
3. Handle success: Show success message, redirect to login
4. Handle errors: Display validation errors to user

---

#### 2. Login Page → `/api/auth/login`

**Database Tables:** `users`

**Frontend Page:** `frontend/src/pages/Login.jsx`

**API Endpoint:** `POST /api/auth/login`

**Request Payload:**
```javascript
{
  email: "ahmed@bahria.edu.pk",
  password: "SecurePass123"
}
```

**Response:**
```javascript
{
  success: true,
  token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  user: {
    user_id: 1,
    email: "ahmed@bahria.edu.pk",
    first_name: "Ahmed",
    last_name: "Ali",
    role: "student",
    is_active: true
  }
}
```

**Integration Steps:**
1. Send POST request with credentials
2. Store token in localStorage: `localStorage.setItem('token', response.token)`
3. Store user data: `localStorage.setItem('user', JSON.stringify(response.user))`
4. Redirect based on role:
   - student → `/student/dashboard`
   - supervisor → `/supervisor/dashboard`
   - coordinator → `/coordinator/dashboard`
   - panel_member → `/panel/dashboard`

---

## 👨‍🎓 STUDENT MODULE INTEGRATION

### Phase 1: Proposal Submission

#### 3. Proposal Submit Page → Multiple APIs

**Database Tables:** `proposals`, `documents`, `plagiarism_reports`

**Frontend Page:** `frontend/src/pages/Student/ProposalSubmit.jsx`

**APIs Used:**


**A. Save Draft/Submit Proposal**
- **Endpoint:** `POST /api/proposals`
- **Request:**
```javascript
{
  title: "AI-Powered Disease Diagnosis System",
  problem_statement: "Current healthcare systems lack...",
  objectives: "Develop an AI system for...",
  methodology: "Machine learning algorithms with CNN...",
  expected_outcomes: "Accurate disease prediction...",
  domain: "Artificial Intelligence",
  keywords: ["AI", "Healthcare", "Machine Learning"],
  technologies: ["Python", "TensorFlow", "React"],
  status: "draft" // or "submitted"
}
```

**B. Upload Document**
- **Endpoint:** `POST /api/documents/upload`
- **Request:** FormData with file
```javascript
const formData = new FormData();
formData.append('file', pdfFile);
formData.append('document_type', 'proposal');
formData.append('group_id', groupId);
```

**C. Check Plagiarism**
- **Endpoint:** `POST /api/turnitin/check`
- **Request:**
```javascript
{
  document_id: 1,
  group_id: 1
}
```
- **Response:**
```javascript
{
  success: true,
  similarity_score: 18,
  report_url: "https://turnitin.com/report/...",
  status: "completed"
}
```

**Integration Flow:**
1. Auto-save draft every 30 seconds → `POST /api/proposals` with `status: "draft"`
2. On final submit → Upload PDF → Check plagiarism → Submit proposal
3. Show progress: "Uploading... → Checking plagiarism... → Submitting..."

---

#### 4. Proposal Status Page → `/api/proposals/group/:groupId`

**Database Tables:** `proposals`, `proposal_evaluations`, `plagiarism_reports`

**Frontend Page:** `frontend/src/pages/Student/ProposalStatus.jsx`

**API Endpoint:** `GET /api/proposals/group/:groupId`

**Response:**
```javascript
{
  success: true,
  proposal: {
    proposal_id: 1,
    group_id: 1,
    title: "AI-Powered Disease Diagnosis System",
    status: "under_review",
    submission_date: "2025-12-01",
    plagiarism: {
      similarity_score: 18,
      status: "passed"
    },
    evaluations: [
      {
        evaluator_name: "Dr. Ayesha Siddiqui",
        total_score: 88,
        recommendation: "approve",
        evaluated_at: "2025-12-05"
      }
    ],
    average_score: 87.67
  }
}
```

**Integration Steps:**
1. Fetch proposal on component mount
2. Display status timeline with color coding
3. Show plagiarism report if available
4. Display panel evaluations in table format

---

#### 5. Student Dashboard → `/api/students/:studentId/dashboard`

**Database Tables:** `students`, `proposals`, `supervisions`, `meetings`, `milestones`

**Frontend Page:** `frontend/src/pages/Student/StudentDashboard.jsx`

**API Endpoint:** `GET /api/students/:studentId/dashboard`

**Response:**
```javascript
{
  success: true,
  student: {
    name: "Ahmed Ali",
    registration_number: "BCS-19-001",
    group_id: 1,
    semester: 7,
    cgpa: 3.2
  },
  proposal: {
    title: "AI-Powered Disease Diagnosis System",
    status: "approved"
  },
  supervisor: {
    name: "Dr. Amna Tariq",
    email: "dr.amna@bahria.edu.pk"
  },
  upcoming_meetings: [...],
  pending_milestones: [...],
  recent_activity: [...]
}
```

---

#### 6. Defense Schedule Page → `/api/defenses/student/:studentId`

**Database Tables:** `proposal_defenses`, `defense_panels`

**Frontend Page:** `frontend/src/pages/Student/StudentDefense.jsx`

**API Endpoint:** `GET /api/defenses/student/:studentId`

**Response:**
```javascript
{
  success: true,
  defenses: [
    {
      defense_id: 1,
      defense_type: "proposal",
      defense_date: "2025-10-25",
      defense_time: "10:00",
      location: "Room D-205",
      status: "scheduled",
      panel_members: [
        { name: "Dr. Ayesha Siddiqui", role: "chair" },
        { name: "Dr. Bilal Ahmed", role: "member" }
      ]
    }
  ]
}
```

---

#### 7. Logbook Page → `/api/logbook/entries`

**Database Tables:** `meetings`

**Frontend Page:** `frontend/src/pages/Student/LogbookPage.jsx`

**APIs:**
- **Create Entry:** `POST /api/logbook/entries`
- **Get Entries:** `GET /api/logbook/student/:studentId`

**Create Entry Request:**
```javascript
{
  group_id: 1,
  meeting_date: "2025-11-01",
  duration_minutes: 60,
  discussion_points: "Discussed project architecture...",
  action_items: ["Complete database design", "Setup GitHub repo"],
  student_signature: "data:image/png;base64,..."
}
```

---

#### 8. Progress Tracking Page → `/api/students/:studentId/progress`

**Database Tables:** `milestones`, `progress_reports`, `documents`

**Frontend Page:** `frontend/src/pages/Student/StudentProgress.jsx`

**API Endpoint:** `GET /api/students/:studentId/progress`

**Response:**
```javascript
{
  success: true,
  overall_progress: 65,
  phases: [
    { name: "Proposal", status: "completed", progress: 100 },
    { name: "SRS", status: "in_progress", progress: 75 },
    { name: "Development", status: "pending", progress: 0 }
  ],
  milestones: [...],
  github_stats: {
    total_commits: 127,
    contributors: ["ahmed", "sara", "hassan"]
  }
}
```

---

#### 9. Documents Page → `/api/documents/group/:groupId`

**Database Tables:** `documents`, `document_versions`

**Frontend Page:** `frontend/src/pages/Student/DocumentsPage.jsx`

**APIs:**
- **Upload:** `POST /api/documents/upload`
- **List:** `GET /api/documents/group/:groupId`
- **Download:** `GET /api/documents/:documentId/download`

---

## 👨‍🏫 SUPERVISOR MODULE INTEGRATION

### Phase 4: Supervision & Monitoring

#### 10. Supervisor Dashboard → `/api/supervision/supervisor/:supervisorId`

**Database Tables:** `supervisions`, `students`, `proposals`, `meetings`

**Frontend Page:** `frontend/src/pages/Supervisor/SupervisorDashboard.jsx`

**API Endpoint:** `GET /api/supervision/supervisor/:supervisorId/dashboard`

**Response:**
```javascript
{
  success: true,
  supervisor: {
    name: "Dr. Amna Tariq",
    current_load: 5,
    max_load: 8
  },
  supervised_groups: [
    {
      group_id: 1,
      students: ["Ahmed Ali", "Sara Khan"],
      project_title: "AI-Based Healthcare System",
      progress: 65,
      last_meeting: "2025-11-15",
      pending_evaluations: 2
    }
  ],
  upcoming_meetings: [...],
  pending_evaluations: [...]
}
```

---

#### 11. My Students Page → `/api/supervision/supervisor/:supervisorId/students`

**Database Tables:** `supervisions`, `students`, `proposals`

**Frontend Page:** `frontend/src/pages/Supervisor/SupervisorStudents.jsx`

**API Endpoint:** `GET /api/supervision/supervisor/:supervisorId/students`

---

#### 12. Logbook Review Page → `/api/logbook/supervisor/:supervisorId`

**Database Tables:** `meetings`

**Frontend Page:** `frontend/src/pages/Supervisor/LogbookReview.jsx`

**APIs:**
- **Get Entries:** `GET /api/logbook/supervisor/:supervisorId`
- **Verify Entry:** `POST /api/logbook/entries/:entryId/verify`

**Verify Request:**
```javascript
{
  supervisor_feedback: "Good progress on database design",
  supervisor_signature: "data:image/png;base64,..."
}
```

---

#### 13. Meetings Page → `/api/meetings`

**Database Tables:** `meetings`

**Frontend Page:** `frontend/src/pages/Supervisor/Meetings.jsx`

**APIs:**
- **Schedule:** `POST /api/meetings`
- **List:** `GET /api/meetings/supervisor/:supervisorId`
- **Update:** `PUT /api/meetings/:meetingId`

---

#### 14. Evaluations List → `/api/supervisor/evaluations/pending`

**Database Tables:** `proposals`, `supervisions`

**Frontend Page:** `frontend/src/pages/Supervisor/EvaluationsList.jsx`

---

#### 15. Evaluation Form → `/api/proposals/:proposalId/evaluate`

**Database Tables:** `proposal_evaluations`

**Frontend Page:** `frontend/src/pages/Supervisor/Evaluation.jsx`

**API Endpoint:** `POST /api/proposals/:proposalId/evaluate`

**Request:**
```javascript
{
  proposal_id: 1,
  evaluator_id: 5,
  problem_clarity_score: 18,
  objectives_clarity_score: 14,
  methodology_soundness_score: 22,
  innovation_feasibility_score: 17,
  literature_review_score: 8,
  presentation_quality_score: 9,
  total_score: 88,
  comments: "Excellent proposal with clear objectives...",
  recommendation: "approve"
}
```

---

## 🎓 COORDINATOR MODULE INTEGRATION

### Phase 2 & 3: Proposal Management & Defense Scheduling

#### 16. Coordinator Dashboard → `/api/coordinator/statistics`

**Database Tables:** All tables

**Frontend Page:** `frontend/src/pages/Coordinator/CoordinatorDashboard.jsx`

**API Endpoint:** `GET /api/coordinator/statistics`

**Response:**
```javascript
{
  success: true,
  statistics: {
    total_students: 68,
    total_groups: 24,
    total_proposals: 24,
    proposals_pending: 5,
    proposals_approved: 19,
    defenses_scheduled: 12,
    defenses_completed: 8
  },
  recent_activity: [...],
  pending_actions: [...]
}
```

---

#### 17. Proposal Management → `/api/proposals`

**Database Tables:** `proposals`, `proposal_evaluations`, `faculty`

**Frontend Page:** `frontend/src/pages/Coordinator/ProposalManagement.jsx`

**APIs:**
- **List All:** `GET /api/proposals?status=submitted`
- **Assign Panel:** `POST /api/proposals/:proposalId/panels`
- **Approve:** `POST /api/proposals/:proposalId/approve`
- **Reject:** `POST /api/proposals/:proposalId/reject`

**Assign Panel Request:**
```javascript
{
  proposal_id: 1,
  panel_members: [
    { faculty_id: 5, role: "chair" },
    { faculty_id: 6, role: "member" },
    { faculty_id: 7, role: "member" }
  ]
}
```

---

#### 18. Defense Management → `/api/defenses`

**Database Tables:** `proposal_defenses`, `defense_panels`

**Frontend Page:** `frontend/src/pages/Coordinator/DefenseManagement.jsx`

**APIs:**
- **Schedule:** `POST /api/defenses`
- **List:** `GET /api/defenses?month=2025-10`
- **Update:** `PUT /api/defenses/:defenseId`

**Schedule Defense Request:**
```javascript
{
  proposal_id: 1,
  defense_type: "proposal",
  defense_date: "2025-10-25",
  defense_time: "10:00",
  location: "Room D-205",
  duration_minutes: 45,
  panel_members: [
    { faculty_id: 5, role: "chair" },
    { faculty_id: 6, role: "member" }
  ]
}
```

---

#### 19. Supervisor Allocation → `/api/supervision/auto-assign`

**Database Tables:** `supervisions`, `faculty`, `proposals`

**Frontend Page:** `frontend/src/pages/Coordinator/SupervisorAllocation.jsx`

**APIs:**
- **Get Unassigned:** `GET /api/students?unassigned=true`
- **Get Available Supervisors:** `GET /api/faculty?available=true`
- **Auto-Assign:** `POST /api/supervision/auto-assign`
- **Manual Assign:** `POST /api/supervision/assignments`

**Auto-Assign Request:**
```javascript
{
  algorithm: "expertise_match", // or "load_balance"
  max_load_per_supervisor: 8
}
```

---

#### 20. Grade Management → `/api/coordinator/grades`

**Database Tables:** `final_grades`

**Frontend Page:** `frontend/src/pages/Coordinator/GradeManagement.jsx`

**APIs:**
- **Get All Grades:** `GET /api/coordinator/grades`
- **Calculate Grade:** `POST /api/grades/calculate`
- **Finalize Grades:** `POST /api/grades/finalize`

**Response:**
```javascript
{
  success: true,
  grades: [
    {
      student_id: 1,
      student_name: "Ahmed Ali",
      proposal_defense_score: 87,
      srs_score: 92,
      supervisor_evaluation_score: 90,
      initial_defense_score: 89,
      midterm_defense_score: 91,
      final_defense_score: 91.4,
      final_thesis_score: 94,
      total_score: 90.7,
      letter_grade: "A"
    }
  ]
}
```

---

## 👥 PANEL MEMBER MODULE INTEGRATION

### Phase 2 & 8: Proposal & Defense Evaluations

#### 21. Panel Dashboard → `/api/panel/dashboard`

**Database Tables:** `defense_panels`, `proposal_defenses`, `proposal_evaluations`

**Frontend Page:** `frontend/src/pages/Panel/PanelDashboard.jsx`

---

#### 22. Assigned Defenses → `/api/panel/defenses`

**Database Tables:** `defense_panels`, `proposal_defenses`

**Frontend Page:** `frontend/src/pages/Panel/AssignedDefenses.jsx`

**API Endpoint:** `GET /api/panel/defenses?panel_member_id=5`

---

#### 23. Evaluations List → `/api/panel/evaluations/pending`

**Database Tables:** `defense_evaluations`

**Frontend Page:** `frontend/src/pages/Panel/EvaluationsList.jsx`

---

#### 24. Defense Evaluation → `/api/defenses/:defenseId/scores`

**Database Tables:** `defense_evaluations`

**Frontend Page:** `frontend/src/pages/Panel/DefenseEvaluation.jsx`

**API Endpoint:** `POST /api/defenses/:defenseId/scores`

**Request:**
```javascript
{
  defense_id: 1,
  evaluator_id: 5,
  presentation_quality: 20,
  problem_understanding: 18,
  solution_approach: 22,
  technical_knowledge: 13,
  qa_performance: 14,
  total_score: 87,
  comments: "Excellent presentation and technical depth",
  recommendation: "pass"
}
```

---

#### 25. Proposal Review → `/api/panel/proposals`

**Database Tables:** `proposals`, `proposal_evaluations`

**Frontend Page:** `frontend/src/pages/Panel/ProposalReview.jsx`

**API Endpoint:** `POST /api/proposals/:proposalId/evaluate`

---

## 🔧 API SERVICE LAYER

Create centralized API service files for each module:

### `frontend/src/services/authService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

export const authService = {
  register: async (userData) => {
    const response = await axios.post(`${API_URL}/register`, userData);
    return response.data;
  },
  
  login: async (credentials) => {
    const response = await axios.post(`${API_URL}/login`, credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};
```

### `frontend/src/services/proposalService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/proposals';
const getAuthHeader = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

export const proposalService = {
  createDraft: async (proposalData) => {
    const response = await axios.post(API_URL, 
      { ...proposalData, status: 'draft' }, 
      getAuthHeader()
    );
    return response.data;
  },
  
  submitProposal: async (proposalId) => {
    const response = await axios.post(
      `${API_URL}/${proposalId}/submit`,
      {},
      getAuthHeader()
    );
    return response.data;
  },
  
  getGroupProposal: async (groupId) => {
    const response = await axios.get(
      `${API_URL}/group/${groupId}`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

---

## ⚠️ ERROR HANDLING

### Standard Error Response Format
```javascript
{
  success: false,
  error: "Error message here",
  details: {} // Optional additional details
}
```

### Frontend Error Handling Pattern
```javascript
try {
  setIsLoading(true);
  const response = await apiService.someMethod();
  
  if (response.success) {
    // Handle success
    setData(response.data);
  } else {
    // Handle API error
    setError(response.error);
  }
} catch (error) {
  // Handle network/unexpected errors
  setError(error.response?.data?.error || 'Network error occurred');
} finally {
  setIsLoading(false);
}
```

---

## ✅ TESTING CHECKLIST

### For Each Page:
- [ ] API endpoint is correctly configured
- [ ] Loading state is shown during API calls
- [ ] Success responses are handled properly
- [ ] Error messages are displayed to user
- [ ] Token is included in authenticated requests
- [ ] Data is refreshed after mutations
- [ ] Form validation works before API call
- [ ] Network errors are caught and handled

### Integration Testing Flow:
1. **Register** → Create account → Verify in database
2. **Login** → Get token → Store in localStorage
3. **Submit Proposal** → Upload PDF → Check plagiarism → Verify in database
4. **Assign Panel** → Send invitations → Verify panel_members table
5. **Evaluate** → Submit scores → Calculate average → Update proposal status
6. **Schedule Defense** → Check conflicts → Send notifications
7. **Grade Calculation** → Aggregate scores → Calculate weighted total → Finalize

---

## 🎯 COMPLETION CRITERIA

### System is Complete When:
1. ✅ All 22 pages can fetch data from backend
2. ✅ All forms can submit data to backend
3. ✅ Authentication works end-to-end
4. ✅ File uploads work (proposals, documents)
5. ✅ Email notifications are sent
6. ✅ Plagiarism checks integrate with Turnitin
7. ✅ GitHub integration tracks commits
8. ✅ Grade calculations match SRS formulas
9. ✅ All user flows from story work completely
10. ✅ No console errors in browser or backend

---

**Last Updated:** December 8, 2025  
**Status:** Ready for Integration  
**Next Step:** Start with Authentication (Login/Register) → Then Student Module → Supervisor → Coordinator → Panel

