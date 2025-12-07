# FYP Frontend - Quick Start Guide

## 🎯 What You Have

### Backend (✅ Complete)
- All 9 phases implemented
- 50+ API endpoints working
- Database with 18+ tables
- All tests passing

### Frontend (🔨 To Build)
- 22 pages needed
- 12 shared components
- Existing: Login, Register, Student Dashboard (with styling)
- **Color Scheme:** Blue (#1E3A8A, #3B82F6, #60A5FA) + White (#FFFFFF, #F8FAFC)

---

## 📚 Key Documents

1. **FRONTEND_IMPLEMENTATION_GUIDE.md** (Main Guide)
   - Complete phase-wise instructions
   - Code examples for every page
   - API integration details
   - 6-week timeline

2. **FRONTEND_PAGES_CHECKLIST.md**
   - List of all 22 pages
   - Features for each page
   - Technology stack

3. **FRONTEND_BACKEND_MAPPING.md**
   - Proof that 22 pages cover everything
   - Maps to User Flow Story (Chapters 1-15)
   - Maps to Backend APIs (All 9 phases)

4. **Backend_Implementation_Guide.md**
   - All API endpoints documented
   - Request/response examples
   - Business logic details

---

## 🚀 Getting Started (Day 1)

### Step 1: Install Dependencies
```bash
cd frontend
npm install
```

### Step 2: Update Existing Login Page
File: `frontend/src/pages/Login.jsx`

Replace the mock credentials section with real API call:
```jsx
const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Role-based redirect
      const redirectPaths = {
        student: '/student/dashboard',
        supervisor: '/supervisor/dashboard',
        coordinator: '/coordinator/dashboard',
        panel_member: '/panel/dashboard',
      };
      
      navigate(redirectPaths[data.user.role] || '/');
    }
  } catch (err) {
    setError('Login failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

### Step 3: Create API Service
File: `frontend/src/services/api.js`

```jsx
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### Step 4: Test Login
1. Start backend: `cd backend && python app.py`
2. Start frontend: `cd frontend && npm run dev`
3. Try logging in with test credentials
4. Verify JWT token is stored
5. Check role-based redirect works

---

## 📋 Implementation Order

### Week 1: Foundation (Days 1-7)
**Priority: HIGH**
- ✅ Update Login with real API
- 🔨 Build Register page
- 🔨 Create shared components (Navbar, Sidebar, Modal, Toast)
- 🔨 Set up Redux store
- 🔨 Configure routing

**Files to Create:**
- `src/pages/Register.jsx`
- `src/components/shared/Navbar.jsx`
- `src/components/shared/Sidebar.jsx`
- `src/components/shared/Modal.jsx`
- `src/components/shared/Toast.jsx`
- `src/services/api.js`
- `src/services/authService.js`
- `src/store/index.js`
- `src/store/authSlice.js`

---

### Week 2: Student Portal (Days 8-14)
**Priority: HIGH**
- 🔨 ProposalSubmit page (4-step wizard with auto-save)
- 🔨 ProposalStatus page (timeline, plagiarism, evaluations)
- ✅ Update StudentDashboard with real data

**Files to Create:**
- `src/pages/Student/ProposalSubmit.jsx`
- `src/pages/Student/ProposalStatus.jsx`
- `src/components/shared/FileUpload.jsx`
- `src/services/proposalService.js`

---

### Week 3: Supervisor Portal (Days 15-21)
**Priority: MEDIUM**
- 🔨 SupervisorDashboard
- 🔨 Evaluation page (PDF viewer + scoring rubric)
- 🔨 MyStudents page
- 🔨 LogbookReview page

**Files to Create:**
- `src/pages/Supervisor/SupervisorDashboard.jsx`
- `src/pages/Supervisor/Evaluation.jsx`
- `src/pages/Supervisor/MyStudents.jsx`
- `src/pages/Supervisor/LogbookReview.jsx`
- `src/components/shared/PDFViewer.jsx`
- `src/components/shared/SignaturePad.jsx`

---

### Week 4: Coordinator Portal (Days 22-28)
**Priority: MEDIUM**
- 🔨 CoordinatorDashboard (statistics + charts)
- 🔨 ProposalManagement (table + assign panel)
- 🔨 DefenseManagement (calendar + scheduling)

**Files to Create:**
- `src/pages/Coordinator/CoordinatorDashboard.jsx`
- `src/pages/Coordinator/ProposalManagement.jsx`
- `src/pages/Coordinator/DefenseManagement.jsx`
- `src/services/defenseService.js`

---

### Week 5: Advanced Features (Days 29-35)
**Priority: MEDIUM**
- 🔨 SupervisorAllocation page
- 🔨 GradeManagement page
- 🔨 Additional student pages (Logbook, Defense, Documents, Progress, Profile)

**Files to Create:**
- `src/pages/Coordinator/SupervisorAllocation.jsx`
- `src/pages/Coordinator/GradeManagement.jsx`
- `src/pages/Student/Logbook.jsx`
- `src/pages/Student/Defense.jsx`
- `src/pages/Student/Documents.jsx`
- `src/pages/Student/Progress.jsx`
- `src/pages/Student/Profile.jsx`
- `src/services/gradeService.js`

---

### Week 6: Panel Portal & Polish (Days 36-42)
**Priority: LOW**
- 🔨 PanelDashboard
- 🔨 DefenseEvaluation page
- 🔨 Testing & bug fixes
- 🔨 UI/UX polish

**Files to Create:**
- `src/pages/Panel/PanelDashboard.jsx`
- `src/pages/Panel/DefenseEvaluation.jsx`

---

## 🎨 Design System (Keep This!)

### Colors
```css
--primary-blue: #1E3A8A;      /* Navy */
--secondary-blue: #3B82F6;    /* Bright */
--accent-blue: #60A5FA;       /* Light */
--white: #FFFFFF;
--off-white: #F8FAFC;
--gray-light: #E2E8F0;
--gray-medium: #64748B;
--gray-dark: #374151;
```

### Typography
- Font: Inter
- Headers: 700 weight, primary-blue color
- Body: 400 weight, gray-dark color

### Components
- Border radius: 8px
- Shadows: `0 4px 20px rgba(30, 58, 138, 0.08)`
- Transitions: `all 0.25s ease`
- Animations: Framer Motion

---

## 🔗 Backend API Endpoints (Quick Reference)

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/auth/verify` - Verify token

### Proposals
- `POST /api/proposals` - Create/update draft
- `POST /api/proposals/:id/submit` - Submit proposal
- `GET /api/proposals/:id` - Get proposal
- `GET /api/proposals/:id/plagiarism` - Get plagiarism report
- `POST /api/proposals/:id/evaluate` - Evaluate proposal

### Documents
- `POST /api/documents/upload` - Upload file
- `GET /api/documents/:id/download` - Download file

### Defenses
- `GET /api/defenses` - Get all defenses
- `POST /api/defenses` - Schedule defense
- `POST /api/defenses/:id/scores` - Submit scores

### Grades
- `GET /api/coordinator/grades` - Get all grades
- `POST /api/grades/finalize` - Finalize grades

**Full API documentation:** See `Backend_Implementation_Guide.md`

---

## ✅ Success Checklist

### Day 1
- [ ] Read FRONTEND_IMPLEMENTATION_GUIDE.md
- [ ] Update Login page with real API
- [ ] Test login with backend
- [ ] Create API service file

### Week 1
- [ ] Register page working
- [ ] Shared components built
- [ ] Redux store configured
- [ ] Routing set up

### Week 2
- [ ] Proposal submission working
- [ ] Proposal status displaying
- [ ] File upload functional
- [ ] Auto-save implemented

### Week 3
- [ ] Supervisor can evaluate proposals
- [ ] PDF viewer working
- [ ] Scoring rubric functional

### Week 4
- [ ] Coordinator can assign panels
- [ ] Defense scheduling working
- [ ] Calendar displaying correctly

### Week 5
- [ ] Grade management complete
- [ ] All student pages functional

### Week 6
- [ ] Panel portal complete
- [ ] All tests passing
- [ ] Ready for deployment

---

## 🆘 Need Help?

### Common Issues
1. **CORS Error:** Configure backend CORS to allow `http://localhost:5173`
2. **401 Unauthorized:** Check JWT token is being sent in headers
3. **File Upload Fails:** Check file size and type validation
4. **Styling Broken:** Ensure CSS variables are defined in `index.css`

### Resources
- Material-UI Docs: https://mui.com/
- Framer Motion Docs: https://www.framer.com/motion/
- React Router Docs: https://reactrouter.com/
- Redux Toolkit Docs: https://redux-toolkit.js.org/

---

## 🎯 Final Goal

Build a complete, production-ready FYP Management System that:
- ✅ Covers all 9 backend phases
- ✅ Implements all 22 pages
- ✅ Maintains blue/white color scheme
- ✅ Provides smooth user experience
- ✅ Works on mobile and desktop
- ✅ Handles errors gracefully
- ✅ Loads quickly and efficiently

**You've got this! Start with Week 1 and build incrementally.** 🚀

