# Frontend-Backend Integration Roadmap
# Phase-by-Phase Connection Guide

**Purpose:** Step-by-step guide to connect frontend pages to backend APIs in logical phases  
**Approach:** Follow backend test phases (Phase 0-9) for systematic integration  
**Timeline:** 8-10 weeks for complete integration

---

## 📊 INTEGRATION PHASES OVERVIEW

| Phase | Focus Area | Frontend Pages | Backend APIs | Duration | Priority |
|-------|-----------|----------------|--------------|----------|----------|
| **Phase 0** | Authentication | Login, Register | auth_routes | Week 1 | 🔴 Critical |
| **Phase 1** | Proposal Submission | ProposalSubmit, ProposalStatus | proposal_routes, document_routes | Week 2 | 🔴 Critical |
| **Phase 2** | Proposal Evaluation | Evaluation (Supervisor), ProposalReview (Panel) | evaluation_routes | Week 3 | 🟠 High |
| **Phase 3** | Defense Scheduling | DefenseManagement, StudentDefense | defense_routes | Week 4 | 🟠 High |
| **Phase 4** | Supervision | SupervisorStudents, Meetings, LogbookReview | supervisor_routes, meeting_routes | Week 5 | 🟡 Medium |
| **Phase 5** | SRS & Documents | DocumentsPage | document_routes | Week 6 | 🟡 Medium |
| **Phase 6** | Logbook & Progress | LogbookPage, StudentProgress | logbook_routes, progress_routes | Week 7 | 🟡 Medium |
| **Phase 7** | Milestones | StudentProgress (milestones) | milestone_routes | Week 8 | 🟢 Low |
| **Phase 8** | Defense Evaluations | DefenseEvaluation, AssignedDefenses | defense_routes | Week 9 | 🟠 High |
| **Phase 9** | Final Grading | GradeManagement | grade_routes | Week 10 | 🔴 Critical |
| **Phase 10** | Dashboards | All Dashboard pages | coordinator_routes, aggregation | Week 11 | 🟢 Low |

---

## 🔴 PHASE 0: AUTHENTICATION (Week 1)

### Goal
Establish secure authentication system with JWT tokens and role-based access control.

### Backend Status
✅ **COMPLETE** - `backend/routes/auth_routes.py` tested with `backend/test_phase0.py`

### Frontend Pages to Connect
1. **Login Page** (`frontend/src/pages/Login.jsx`)
2. **Register Page** (`frontend/src/pages/Register.jsx`)

### Step-by-Step Integration

#### Step 1: Create API Service
**File:** `frontend/src/services/authService.js`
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
    if (response.data.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  getToken: () => {
    return localStorage.getItem('token');
  }
};
```

#### Step 2: Update Login Page
**File:** `frontend/src/pages/Login.jsx`

**Replace the handleSubmit function:**
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setIsLoading(true);

  try {
    const response = await authService.login({ email, password });
    
    if (response.success) {
      // Redirect based on role
      const redirectPaths = {
        student: '/student/dashboard',
        supervisor: '/supervisor/dashboard',
        coordinator: '/coordinator/dashboard',
        panel_member: '/panel/dashboard',
        admin: '/coordinator/dashboard',
      };
      
      const userRole = response.user?.role;
      navigate(redirectPaths[userRole] || '/login');
    } else {
      setError(response.error || 'Login failed');
    }
  } catch (err) {
    setError(err.response?.data?.error || 'Network error. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

#### Step 3: Update Register Page
**File:** `frontend/src/pages/Register.jsx`

**Replace the handleSubmit function:**
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) return;
  
  setIsLoading(true);
  
  try {
    const backendData = {
      email: formData.email,
      password: formData.password,
      first_name: formData.firstName,
      last_name: formData.lastName,
      role: formData.role,
    };
    
    if (formData.role === 'student') {
      backendData.registration_number = formData.registrationNumber;
      backendData.program = formData.program;
      backendData.semester = parseInt(formData.semester);
      backendData.cgpa = parseFloat(formData.cgpa);
    } else {
      backendData.employee_id = formData.employeeId;
      backendData.designation = formData.designation;
      backendData.department = formData.department;
    }
    
    const response = await authService.register(backendData);
    
    if (response.success) {
      alert('Registration successful! Please login.');
      navigate('/login');
    } else {
      setErrors({ submit: response.error });
    }
  } catch (err) {
    setErrors({ submit: err.response?.data?.error || 'Registration failed' });
  } finally {
    setIsLoading(false);
  }
};
```

#### Step 4: Test Authentication
**Testing Checklist:**
- [ ] Register new student account
- [ ] Register new faculty account
- [ ] Login with student credentials
- [ ] Login with faculty credentials
- [ ] Verify token is stored in localStorage
- [ ] Verify redirect to correct dashboard
- [ ] Test invalid credentials
- [ ] Test duplicate email registration

**Backend Test:** Run `python backend/test_phase0.py`

---


## 🔴 PHASE 1: PROPOSAL SUBMISSION (Week 2)

### Goal
Enable students to create, save drafts, upload documents, check plagiarism, and submit proposals.

### Backend Status
✅ **COMPLETE** - `backend/routes/proposal_routes.py`, `backend/routes/document_routes.py` tested with `backend/test_phase1.py`

### Frontend Pages to Connect
1. **Proposal Submit** (`frontend/src/pages/Student/ProposalSubmit.jsx`)
2. **Proposal Status** (`frontend/src/pages/Student/ProposalStatus.jsx`)

### Database Tables
- `proposals`
- `documents`
- `plagiarism_reports`

### Step-by-Step Integration

#### Step 1: Create Proposal Service
**File:** `frontend/src/services/proposalService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/proposals';
const DOC_URL = 'http://localhost:5000/api/documents';
const TURNITIN_URL = 'http://localhost:5000/api/turnitin';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const proposalService = {
  // Save draft or submit proposal
  saveProposal: async (proposalData, status = 'draft') => {
    const response = await axios.post(
      API_URL,
      { ...proposalData, status },
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get proposal by group ID
  getGroupProposal: async (groupId) => {
    const response = await axios.get(
      `${API_URL}/group/${groupId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Upload document
  uploadDocument: async (file, documentType, groupId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);
    formData.append('group_id', groupId);
    
    const response = await axios.post(
      `${DOC_URL}/upload`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  },
  
  // Check plagiarism
  checkPlagiarism: async (documentId, groupId) => {
    const response = await axios.post(
      `${TURNITIN_URL}/check`,
      { document_id: documentId, group_id: groupId },
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get plagiarism report
  getPlagiarismReport: async (proposalId) => {
    const response = await axios.get(
      `${API_URL}/${proposalId}/plagiarism`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Update Proposal Submit Page
**File:** `frontend/src/pages/Student/ProposalSubmit.jsx`

**Add auto-save functionality:**
```javascript
// Auto-save every 30 seconds
useEffect(() => {
  const autoSaveInterval = setInterval(async () => {
    if (formData.title && formData.problemStatement) {
      try {
        await proposalService.saveProposal(formData, 'draft');
        console.log('Auto-saved draft');
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }
  }, 30000); // 30 seconds

  return () => clearInterval(autoSaveInterval);
}, [formData]);
```

**Update handleSubmit:**
```javascript
const handleSubmit = async () => {
  setIsSubmitting(true);
  
  try {
    // Step 1: Upload PDF
    const uploadResponse = await proposalService.uploadDocument(
      formData.document,
      'proposal',
      user.group_id
    );
    
    if (!uploadResponse.success) {
      throw new Error('Document upload failed');
    }
    
    // Step 2: Check plagiarism
    const plagiarismResponse = await proposalService.checkPlagiarism(
      uploadResponse.document.document_id,
      user.group_id
    );
    
    // Step 3: Submit proposal
    const proposalData = {
      title: formData.title,
      problem_statement: formData.problemStatement,
      objectives: formData.objectives,
      methodology: formData.methodology,
      expected_outcomes: formData.expectedOutcomes,
      domain: formData.domain,
      keywords: formData.keywords,
      technologies: formData.technologies,
      document_id: uploadResponse.document.document_id
    };
    
    const submitResponse = await proposalService.saveProposal(proposalData, 'submitted');
    
    if (submitResponse.success) {
      alert('Proposal submitted successfully!');
      navigate('/student/proposal/status');
    }
  } catch (error) {
    setError(error.response?.data?.error || 'Submission failed');
  } finally {
    setIsSubmitting(false);
  }
};
```

#### Step 3: Update Proposal Status Page
**File:** `frontend/src/pages/Student/ProposalStatus.jsx`

**Fetch proposal data:**
```javascript
useEffect(() => {
  const fetchProposal = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const response = await proposalService.getGroupProposal(user.group_id);
      
      if (response.success) {
        setProposal(response.proposal);
        
        // Fetch plagiarism report if available
        if (response.proposal.proposal_id) {
          const plagiarismResponse = await proposalService.getPlagiarismReport(
            response.proposal.proposal_id
          );
          setPlagiarismReport(plagiarismResponse.report);
        }
      }
    } catch (error) {
      console.error('Error fetching proposal:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  fetchProposal();
}, []);
```

#### Step 4: Test Proposal Submission
**Testing Checklist:**
- [ ] Create draft proposal
- [ ] Verify auto-save works
- [ ] Upload PDF document
- [ ] Check plagiarism detection
- [ ] Submit final proposal
- [ ] View proposal status
- [ ] See plagiarism report
- [ ] View panel evaluations (after Phase 2)

**Backend Test:** Run `python backend/test_phase1.py`

---

## 🟠 PHASE 2: PROPOSAL EVALUATION (Week 3)

### Goal
Enable panel members and supervisors to evaluate proposals with scoring rubrics.

### Backend Status
✅ **COMPLETE** - `backend/routes/evaluation_routes.py` tested with `backend/test_phase2.py`

### Frontend Pages to Connect
1. **Evaluation Form (Supervisor)** (`frontend/src/pages/Supervisor/Evaluation.jsx`)
2. **Evaluations List (Supervisor)** (`frontend/src/pages/Supervisor/EvaluationsList.jsx`)
3. **Proposal Review (Panel)** (`frontend/src/pages/Panel/ProposalReview.jsx`)

### Database Tables
- `proposal_evaluations`
- `proposals`

### Step-by-Step Integration

#### Step 1: Create Evaluation Service
**File:** `frontend/src/services/evaluationService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/proposals';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const evaluationService = {
  // Get pending evaluations for supervisor/panel member
  getPendingEvaluations: async (evaluatorId) => {
    const response = await axios.get(
      `${API_URL}/evaluations/pending?evaluator_id=${evaluatorId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Submit evaluation
  submitEvaluation: async (proposalId, evaluationData) => {
    const response = await axios.post(
      `${API_URL}/${proposalId}/evaluate`,
      evaluationData,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get proposal details for evaluation
  getProposalForEvaluation: async (proposalId) => {
    const response = await axios.get(
      `${API_URL}/${proposalId}`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Update Evaluation Form
**File:** `frontend/src/pages/Supervisor/Evaluation.jsx` or `frontend/src/pages/Panel/ProposalReview.jsx`

**Submit evaluation:**
```javascript
const handleSubmitEvaluation = async () => {
  if (!evaluationForm.recommendation) {
    alert('Please select a recommendation');
    return;
  }
  
  try {
    const totalScore = calculateTotalScore();
    
    const evaluationData = {
      proposal_id: selectedProposal.proposal_id,
      evaluator_id: user.faculty_id,
      problem_clarity_score: evaluationForm.problem_clarity_score,
      objectives_clarity_score: evaluationForm.objectives_clarity_score,
      methodology_soundness_score: evaluationForm.methodology_soundness_score,
      innovation_feasibility_score: evaluationForm.innovation_feasibility_score,
      literature_review_score: evaluationForm.literature_review_score,
      presentation_quality_score: evaluationForm.presentation_quality_score,
      total_score: totalScore,
      comments: evaluationForm.comments,
      recommendation: evaluationForm.recommendation,
      evaluated_at: new Date().toISOString()
    };
    
    const response = await evaluationService.submitEvaluation(
      selectedProposal.proposal_id,
      evaluationData
    );
    
    if (response.success) {
      alert('Evaluation submitted successfully!');
      closeModal();
      fetchPendingEvaluations(); // Refresh list
    }
  } catch (error) {
    alert(error.response?.data?.error || 'Failed to submit evaluation');
  }
};
```

#### Step 3: Test Evaluation Flow
**Testing Checklist:**
- [ ] Panel member sees assigned proposals
- [ ] Can view proposal PDF
- [ ] Submit evaluation with scores
- [ ] Verify total score calculation
- [ ] Check recommendation options work
- [ ] Verify evaluation saved in database
- [ ] Student can see evaluation on status page

**Backend Test:** Run `python backend/test_phase2.py`

---

## 🟠 PHASE 3: DEFENSE SCHEDULING (Week 4)

### Goal
Coordinator schedules defenses, assigns panels, handles conflicts, sends notifications.

### Backend Status
✅ **COMPLETE** - `backend/routes/defense_routes.py` tested with `backend/test_phase3.py`

### Frontend Pages to Connect
1. **Defense Management (Coordinator)** (`frontend/src/pages/Coordinator/DefenseManagement.jsx`)
2. **Student Defense Schedule** (`frontend/src/pages/Student/StudentDefense.jsx`)
3. **Assigned Defenses (Panel)** (`frontend/src/pages/Panel/AssignedDefenses.jsx`)

### Database Tables
- `proposal_defenses`
- `defense_panels`

### Step-by-Step Integration

#### Step 1: Create Defense Service
**File:** `frontend/src/services/defenseService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/defenses';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const defenseService = {
  // Schedule defense
  scheduleDefense: async (defenseData) => {
    const response = await axios.post(API_URL, defenseData, getAuthHeader());
    return response.data;
  },
  
  // Get defenses by month (for calendar)
  getDefensesByMonth: async (year, month) => {
    const response = await axios.get(
      `${API_URL}?year=${year}&month=${month}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get student's defenses
  getStudentDefenses: async (studentId) => {
    const response = await axios.get(
      `${API_URL}/student/${studentId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get panel member's assigned defenses
  getPanelDefenses: async (panelMemberId) => {
    const response = await axios.get(
      `${API_URL}/panel/${panelMemberId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Assign panel to defense
  assignPanel: async (defenseId, panelMembers) => {
    const response = await axios.post(
      `${API_URL}/${defenseId}/panels`,
      { panel_members: panelMembers },
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Update Defense Management Page
**File:** `frontend/src/pages/Coordinator/DefenseManagement.jsx`

**Schedule defense with conflict checking:**
```javascript
const handleScheduleDefense = async (defenseData) => {
  try {
    const response = await defenseService.scheduleDefense({
      proposal_id: defenseData.proposalId,
      defense_type: defenseData.type,
      defense_date: defenseData.date,
      defense_time: defenseData.time,
      location: defenseData.location,
      duration_minutes: defenseData.duration,
      panel_members: defenseData.panelMembers
    });
    
    if (response.success) {
      alert('Defense scheduled successfully!');
      fetchDefenses(); // Refresh calendar
    } else if (response.conflicts) {
      // Show conflict warnings
      setConflicts(response.conflicts);
    }
  } catch (error) {
    alert(error.response?.data?.error || 'Failed to schedule defense');
  }
};
```

#### Step 3: Test Defense Scheduling
**Testing Checklist:**
- [ ] Schedule proposal defense
- [ ] Check room conflict detection
- [ ] Check panel member availability
- [ ] Assign panel members
- [ ] View defense on calendar
- [ ] Student sees defense schedule
- [ ] Panel member sees assignment

**Backend Test:** Run `python backend/test_phase3.py`

---


## 🟡 PHASE 4: SUPERVISION (Week 5)

### Goal
Assign supervisors to groups, track meetings, manage logbook entries.

### Backend Status
✅ **COMPLETE** - `backend/routes/supervisor_routes.py`, `backend/routes/meeting_routes.py` tested with `backend/test_phase4_supervision.py`

### Frontend Pages to Connect
1. **Supervisor Allocation (Coordinator)** (`frontend/src/pages/Coordinator/SupervisorAllocation.jsx`)
2. **My Students (Supervisor)** (`frontend/src/pages/Supervisor/SupervisorStudents.jsx`)
3. **Meetings (Supervisor)** (`frontend/src/pages/Supervisor/Meetings.jsx`)
4. **Logbook Review (Supervisor)** (`frontend/src/pages/Supervisor/LogbookReview.jsx`)

### Database Tables
- `supervisions`
- `meetings`
- `faculty`

### Step-by-Step Integration

#### Step 1: Create Supervision Service
**File:** `frontend/src/services/supervisionService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/supervision';
const MEETING_URL = 'http://localhost:5000/api/meetings';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const supervisionService = {
  // Auto-assign supervisors
  autoAssign: async (algorithm = 'expertise_match') => {
    const response = await axios.post(
      `${API_URL}/auto-assign`,
      { algorithm },
      getAuthHeader()
    );
    return response.data;
  },
  
  // Manual assignment
  assignSupervisor: async (groupId, supervisorId) => {
    const response = await axios.post(
      `${API_URL}/assignments`,
      { group_id: groupId, supervisor_id: supervisorId },
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get supervisor's students
  getSupervisorStudents: async (supervisorId) => {
    const response = await axios.get(
      `${API_URL}/supervisor/${supervisorId}/students`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Schedule meeting
  scheduleMeeting: async (meetingData) => {
    const response = await axios.post(MEETING_URL, meetingData, getAuthHeader());
    return response.data;
  },
  
  // Get meetings
  getMeetings: async (supervisorId) => {
    const response = await axios.get(
      `${MEETING_URL}/supervisor/${supervisorId}`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Update Supervisor Allocation Page
**File:** `frontend/src/pages/Coordinator/SupervisorAllocation.jsx`

**Run auto-assignment:**
```javascript
const handleAutoAssign = async () => {
  setIsAssigning(true);
  try {
    const response = await supervisionService.autoAssign('expertise_match');
    
    if (response.success) {
      alert(`Successfully assigned ${response.assignments.length} groups`);
      fetchUnassignedGroups(); // Refresh
    }
  } catch (error) {
    alert(error.response?.data?.error || 'Auto-assignment failed');
  } finally {
    setIsAssigning(false);
  }
};
```

#### Step 3: Test Supervision Flow
**Testing Checklist:**
- [ ] Run auto-assignment algorithm
- [ ] Manually assign supervisor
- [ ] View supervisor's students
- [ ] Schedule meeting
- [ ] View meeting history
- [ ] Check load balancing

**Backend Test:** Run `python backend/test_phase4_supervision.py`

---

## 🟡 PHASE 5: DOCUMENTS & SRS (Week 6)

### Goal
Upload, version, and manage all project documents (SRS, thesis, etc.).

### Backend Status
✅ **COMPLETE** - `backend/routes/document_routes.py`

### Frontend Pages to Connect
1. **Documents Page (Student)** (`frontend/src/pages/Student/DocumentsPage.jsx`)

### Database Tables
- `documents`
- `document_versions`

### Step-by-Step Integration

#### Step 1: Create Document Service
**File:** `frontend/src/services/documentService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/documents';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});

export const documentService = {
  // Upload document
  uploadDocument: async (file, documentType, groupId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);
    formData.append('group_id', groupId);
    
    const response = await axios.post(
      `${API_URL}/upload`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    return response.data;
  },
  
  // Get group documents
  getGroupDocuments: async (groupId) => {
    const response = await axios.get(
      `${API_URL}/group/${groupId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Download document
  downloadDocument: async (documentId) => {
    const response = await axios.get(
      `${API_URL}/${documentId}/download`,
      {
        ...getAuthHeader(),
        responseType: 'blob'
      }
    );
    return response.data;
  },
  
  // Get document versions
  getVersionHistory: async (documentId) => {
    const response = await axios.get(
      `${API_URL}/${documentId}/versions`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Test Document Management
**Testing Checklist:**
- [ ] Upload SRS document
- [ ] Upload thesis document
- [ ] View document list
- [ ] Download document
- [ ] View version history
- [ ] Upload new version

---

## 🟡 PHASE 6: LOGBOOK & PROGRESS (Week 7)

### Goal
Digital logbook for meetings, progress tracking with GitHub integration.

### Backend Status
✅ **COMPLETE** - `backend/routes/logbook_routes.py`, `backend/routes/progress_routes.py`

### Frontend Pages to Connect
1. **Logbook Page (Student)** (`frontend/src/pages/Student/LogbookPage.jsx`)
2. **Logbook Review (Supervisor)** (`frontend/src/pages/Supervisor/LogbookReview.jsx`)
3. **Progress Tracking (Student)** (`frontend/src/pages/Student/StudentProgress.jsx`)

### Database Tables
- `meetings` (logbook entries)
- `progress_reports`
- `milestones`

### Step-by-Step Integration

#### Step 1: Create Logbook Service
**File:** `frontend/src/services/logbookService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/logbook';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const logbookService = {
  // Create logbook entry
  createEntry: async (entryData) => {
    const response = await axios.post(
      `${API_URL}/entries`,
      entryData,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get student's entries
  getStudentEntries: async (studentId) => {
    const response = await axios.get(
      `${API_URL}/student/${studentId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Verify entry (supervisor)
  verifyEntry: async (entryId, feedback, signature) => {
    const response = await axios.post(
      `${API_URL}/entries/${entryId}/verify`,
      { supervisor_feedback: feedback, supervisor_signature: signature },
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Test Logbook Flow
**Testing Checklist:**
- [ ] Student creates logbook entry
- [ ] Add discussion points
- [ ] Add action items
- [ ] Sign with signature pad
- [ ] Supervisor views entry
- [ ] Supervisor verifies entry
- [ ] Supervisor adds feedback

---

## 🟡 PHASE 7: MILESTONES (Week 8)

### Goal
Track project milestones and deliverables.

### Backend Status
✅ **COMPLETE** - `backend/routes/milestone_routes.py`

### Frontend Pages to Connect
1. **Progress Tracking (Student)** (`frontend/src/pages/Student/StudentProgress.jsx`) - Milestones section

### Database Tables
- `milestones`

### Step-by-Step Integration

#### Step 1: Create Milestone Service
**File:** `frontend/src/services/milestoneService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/milestones';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const milestoneService = {
  // Get group milestones
  getGroupMilestones: async (groupId) => {
    const response = await axios.get(
      `${API_URL}/group/${groupId}`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Create milestone
  createMilestone: async (milestoneData) => {
    const response = await axios.post(API_URL, milestoneData, getAuthHeader());
    return response.data;
  },
  
  // Complete milestone
  completeMilestone: async (milestoneId, submissionNotes) => {
    const response = await axios.post(
      `${API_URL}/${milestoneId}/complete`,
      { submission_notes: submissionNotes },
      getAuthHeader()
    );
    return response.data;
  }
};
```

---

## 🟠 PHASE 8: DEFENSE EVALUATIONS (Week 9)

### Goal
Panel members evaluate defense presentations with detailed scoring.

### Backend Status
✅ **COMPLETE** - `backend/routes/defense_routes.py` tested with `backend/test_phase8_defenses.py`

### Frontend Pages to Connect
1. **Defense Evaluation (Panel)** (`frontend/src/pages/Panel/DefenseEvaluation.jsx`)
2. **Evaluations List (Panel)** (`frontend/src/pages/Panel/EvaluationsList.jsx`)

### Database Tables
- `defense_evaluations`
- `proposal_defenses`

### Step-by-Step Integration

#### Step 1: Create Defense Evaluation Service
**File:** `frontend/src/services/defenseEvaluationService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/defenses';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const defenseEvaluationService = {
  // Submit defense evaluation
  submitEvaluation: async (defenseId, evaluationData) => {
    const response = await axios.post(
      `${API_URL}/${defenseId}/scores`,
      evaluationData,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Get pending evaluations
  getPendingEvaluations: async (panelMemberId) => {
    const response = await axios.get(
      `${API_URL}/evaluations/pending?panel_member_id=${panelMemberId}`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Test Defense Evaluation
**Testing Checklist:**
- [ ] Panel member sees completed defenses
- [ ] Submit evaluation scores
- [ ] Verify total score calculation
- [ ] Check average calculation
- [ ] Verify result determination (Pass/Fail)

**Backend Test:** Run `python backend/test_phase8_defenses.py`

---

## 🔴 PHASE 9: FINAL GRADING (Week 10)

### Goal
Calculate weighted final grades from all components and finalize grades.

### Backend Status
✅ **COMPLETE** - `backend/routes/grade_routes.py` tested with `backend/test_phase9.py`

### Frontend Pages to Connect
1. **Grade Management (Coordinator)** (`frontend/src/pages/Coordinator/GradeManagement.jsx`)

### Database Tables
- `final_grades`

### Step-by-Step Integration

#### Step 1: Create Grade Service
**File:** `frontend/src/services/gradeService.js`
```javascript
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/grades';
const COORD_URL = 'http://localhost:5000/api/coordinator';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const gradeService = {
  // Get all grades
  getAllGrades: async () => {
    const response = await axios.get(
      `${COORD_URL}/grades`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Calculate final grade
  calculateGrade: async (studentId) => {
    const response = await axios.post(
      `${API_URL}/calculate`,
      { student_id: studentId },
      getAuthHeader()
    );
    return response.data;
  },
  
  // Finalize all grades
  finalizeGrades: async () => {
    const response = await axios.post(
      `${API_URL}/finalize`,
      {},
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Update Grade Management Page
**File:** `frontend/src/pages/Coordinator/GradeManagement.jsx`

**Calculate and finalize grades:**
```javascript
const handleFinalizeGrades = async () => {
  if (!window.confirm('Are you sure? This action cannot be undone.')) {
    return;
  }
  
  try {
    const response = await gradeService.finalizeGrades();
    
    if (response.success) {
      alert(`Successfully finalized grades for ${response.count} students`);
      fetchGrades(); // Refresh
    }
  } catch (error) {
    alert(error.response?.data?.error || 'Failed to finalize grades');
  }
};
```

#### Step 3: Test Grading System
**Testing Checklist:**
- [ ] View all student grades
- [ ] Calculate weighted total
- [ ] Verify letter grade assignment
- [ ] Finalize grades
- [ ] Verify grades are locked
- [ ] Check grade distribution chart

**Backend Test:** Run `python backend/test_phase9.py`

---

## 🟢 PHASE 10: DASHBOARDS (Week 11)

### Goal
Aggregate data for all dashboard pages with statistics and recent activity.

### Frontend Pages to Connect
1. **Student Dashboard** (`frontend/src/pages/Student/StudentDashboard.jsx`)
2. **Supervisor Dashboard** (`frontend/src/pages/Supervisor/SupervisorDashboard.jsx`)
3. **Coordinator Dashboard** (`frontend/src/pages/Coordinator/CoordinatorDashboard.jsx`)
4. **Panel Dashboard** (`frontend/src/pages/Panel/PanelDashboard.jsx`)

### Step-by-Step Integration

#### Step 1: Create Dashboard Services
**File:** `frontend/src/services/dashboardService.js`
```javascript
import axios from 'axios';

const getAuthHeader = () => ({
  headers: { 
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
    'Content-Type': 'application/json'
  }
});

export const dashboardService = {
  // Student dashboard
  getStudentDashboard: async (studentId) => {
    const response = await axios.get(
      `http://localhost:5000/api/students/${studentId}/dashboard`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Supervisor dashboard
  getSupervisorDashboard: async (supervisorId) => {
    const response = await axios.get(
      `http://localhost:5000/api/supervision/supervisor/${supervisorId}/dashboard`,
      getAuthHeader()
    );
    return response.data;
  },
  
  // Coordinator dashboard
  getCoordinatorDashboard: async () => {
    const response = await axios.get(
      'http://localhost:5000/api/coordinator/statistics',
      getAuthHeader()
    );
    return response.data;
  },
  
  // Panel dashboard
  getPanelDashboard: async (panelMemberId) => {
    const response = await axios.get(
      `http://localhost:5000/api/panel/dashboard?panel_member_id=${panelMemberId}`,
      getAuthHeader()
    );
    return response.data;
  }
};
```

#### Step 2: Test All Dashboards
**Testing Checklist:**
- [ ] Student sees proposal status, supervisor, meetings
- [ ] Supervisor sees supervised groups, pending evaluations
- [ ] Coordinator sees system-wide statistics
- [ ] Panel member sees assigned defenses, pending evaluations

---

## ✅ FINAL INTEGRATION CHECKLIST

### System-Wide Testing
- [ ] All 22 pages load without errors
- [ ] Authentication works for all roles
- [ ] Token refresh/expiry handled
- [ ] File uploads work (PDF, images)
- [ ] Email notifications sent
- [ ] Plagiarism checks work
- [ ] GitHub integration tracks commits
- [ ] All CRUD operations work
- [ ] Error messages display properly
- [ ] Loading states show during API calls

### User Flow Testing
- [ ] Complete student journey (register → submit → defend → graduate)
- [ ] Complete supervisor journey (assign → meet → evaluate)
- [ ] Complete coordinator journey (manage → schedule → grade)
- [ ] Complete panel journey (evaluate proposals → evaluate defenses)

### Performance Testing
- [ ] Pages load in < 2 seconds
- [ ] API responses in < 500ms
- [ ] File uploads work for 10MB files
- [ ] Dashboard handles 100+ records

### Security Testing
- [ ] Unauthorized access blocked
- [ ] Role-based access control works
- [ ] SQL injection prevented
- [ ] XSS attacks prevented
- [ ] CSRF tokens implemented

---

## 🎯 SUCCESS CRITERIA

### Integration is Complete When:
1. ✅ All 22 pages fetch real data from backend
2. ✅ All forms submit data successfully
3. ✅ All user flows work end-to-end
4. ✅ No console errors in browser
5. ✅ No backend errors in logs
6. ✅ All backend tests pass
7. ✅ System matches SRS requirements
8. ✅ User flow story works completely

---

**Last Updated:** December 8, 2025  
**Total Phases:** 10  
**Estimated Timeline:** 10-11 weeks  
**Status:** Ready to Begin Integration

**Next Step:** Start with Phase 0 (Authentication) and work sequentially through each phase.

