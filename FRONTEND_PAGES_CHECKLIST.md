# FYP Management System - Frontend Pages Checklist

Based on the complete SRS document analysis, here are ALL pages that need to be implemented:

---

## 📋 AUTHENTICATION PAGES (2 pages)

### ✅ Public Routes
- [ ] **Login Page** (`/login`)
  - Email/password form
  - Remember me checkbox
  - Forgot password link
  - Register link
  - Role-based redirect after login

- [ ] **Register Page** (`/register`)
  - Multi-role registration (Student/Faculty)
  - Form validation
  - Password strength indicator
  - Registration number (students)
  - Employee ID (faculty)

---

## 🎓 STUDENT PORTAL (8 pages)

### ✅ Student Routes (`/student/*`)

1. [ ] **Student Dashboard** (`/student/dashboard`)
   - Progress percentage card
   - Upcoming deadlines widget
   - Today's tasks list
   - Defense countdown timer
   - Supervisor info card
   - Group members card
   - Recent notifications feed
   - Weekly study hours chart
   - Quick action buttons

2. [ ] **Proposal Submission** (`/student/proposal/submit`)
   - Multi-step form (4 steps)
   - Step 1: Project Information
   - Step 2: Problem & Objectives
   - Step 3: Methodology
   - Step 4: Document Upload
   - Auto-save every 30 seconds
   - Save as draft functionality
   - PDF upload with validation

3. [ ] **Proposal Status** (`/student/proposal/status`)
   - Status timeline visualization
   - Current status badge
   - Plagiarism report card
   - Panel members list
   - Evaluation scores table
   - Faculty feedback comments
   - Download proposal PDF
   - Submit revision button

4. [ ] **Logbook Page** (`/student/logbook`)
   - Timeline view of entries
   - Add entry button (floating)
   - Filter controls (All/Verified/Pending)
   - Meeting count statistics
   - Entry cards with verification status
   - Add/Edit entry modal with signature pad
   - Export to PDF

5. [ ] **Defense Schedule** (`/student/defense`)
   - Defense calendar (monthly view)
   - Countdown timer to next defense
   - Defense details card
   - Panel members list with photos
   - Preparation checklist
   - Past defenses history
   - Add to calendar button

6. [ ] **Documents Page** (`/student/documents`)
   - Upload document button
   - Filter sidebar (type, status, date)
   - Grid/List view toggle
   - Document cards with status
   - Upload modal with drag-drop
   - PDF preview modal
   - Version history drawer

7. [ ] **Progress Tracking** (`/student/progress`)
   - Overall progress bar (0-100%)
   - Phase timeline (9 phases)
   - Milestone checklist
   - GitHub integration widget
   - Commits graph
   - Meeting statistics card
   - Progress trend charts

8. [ ] **Student Profile** (`/student/profile`)
   - Profile picture upload
   - Personal info form
   - Academic info display
   - Change password section
   - Notification preferences
   - Save changes button

---

## 👨‍🏫 SUPERVISOR PORTAL (5 pages)

### ✅ Supervisor Routes (`/supervisor/*`)

1. [ ] **Supervisor Dashboard** (`/supervisor/dashboard`)
   - Total students card
   - Average progress card
   - Pending evaluations card
   - Alerts widget
   - Upcoming meetings calendar
   - Recent activity feed
   - Pending logbook verifications

2. [ ] **My Students Page** (`/supervisor/students`)
   - Grid/List view toggle
   - Filter bar (progress, phase, status)
   - Search box
   - Student cards with progress
   - Action buttons (View Details, Schedule Meeting)

3. [ ] **Student Progress Detail** (`/supervisor/student/:id`)
   - Student header with info
   - Overall completion percentage
   - Phase timeline
   - Milestone checklist
   - GitHub activity section
   - Meeting history table
   - Documents list
   - Defenses section
   - Action buttons (Add Feedback, Schedule Meeting, Email)

4. [ ] **Logbook Review** (`/supervisor/logbook/:studentId`)
   - Filter tabs (All/Verified/Pending)
   - Date range filter
   - Entries timeline
   - Statistics card
   - Entry cards with details
   - Verification modal with signature pad

5. [ ] **Evaluation Page** (`/supervisor/evaluate/:proposalId`)
   - Split view (Document viewer + Form)
   - PDF embedded viewer
   - Evaluation form with scoring rubric:
     - Problem Clarity (0-20)
     - Objectives Clarity (0-15)
     - Methodology Soundness (0-25)
     - Innovation/Feasibility (0-20)
     - Literature Review (0-10)
     - Presentation Quality (0-10)
   - Auto-calculated total score
   - Comments textarea
   - Recommendation dropdown

---

## 👔 COORDINATOR PORTAL (5 pages)

### ✅ Coordinator Routes (`/coordinator/*`)

1. [ ] **Coordinator Dashboard** (`/coordinator/dashboard`)
   - Statistics cards (Students, Groups, Proposals, Defenses)
   - Phase distribution pie chart
   - Progress trend line chart
   - Grade distribution histogram
   - Supervisor load bar chart
   - Recent activity feed

2. [ ] **Proposal Management** (`/coordinator/proposals`)
   - Proposals table with columns:
     - Group ID, Title, Submission Date
     - Status badge, Plagiarism score
     - Panel status, Evaluation progress
   - Filters (status, date range, search)
   - Bulk actions (Assign Panel, Send Reminder)
   - Assign Panel modal with faculty selection
   - View Proposal modal with PDF viewer
   - Approve/Reject buttons

3. [ ] **Defense Management** (`/coordinator/defenses`)
   - Full calendar component (monthly view)
   - Color-coded defense blocks
   - Week/Day view toggle
   - Add/Edit Defense modal:
     - Group selection
     - Defense type dropdown
     - Date/Time pickers
     - Room dropdown with availability
     - Panel members multi-select
     - Conflict warnings
   - Unscheduled groups sidebar
   - Drag-and-drop scheduling

4. [ ] **Supervisor Allocation** (`/coordinator/allocation`)
   - Split view layout:
     - Left: Unassigned groups list
     - Right: Available supervisors cards
   - Drag-and-drop assignment
   - Run Auto-Assignment button
   - Auto-assignment results table
   - Match score percentages
   - Load balancing chart
   - Save/Reset buttons

5. [ ] **Grade Management** (`/coordinator/grades`)
   - Grades table with all components:
     - Proposal Defense (10%)
     - SRS (10%)
     - Supervisor (20%)
     - Initial Defense (10%)
     - Midterm Defense (15%)
     - Final Defense (25%)
     - Final Thesis (10%)
     - Total (100%)
     - Letter Grade
   - Auto-calculated totals
   - Color-coded cells (red for missing)
   - Editable cells for adjustments
   - Grade distribution chart
   - Export buttons (CSV, Excel, PDF)
   - Finalize Grades button

---

## 🎯 PANEL MEMBER PORTAL (2 pages)

### ✅ Panel Routes (`/panel/*`)

1. [ ] **Panel Dashboard** (`/panel/dashboard`)
   - Assigned defenses card
   - Pending evaluations card
   - Upcoming defenses list
   - Calendar widget

2. [ ] **Defense Evaluation** (`/panel/evaluate/:defenseId`)
   - Student information section
   - Document access buttons
   - Evaluation form with scoring:
     - Presentation Quality (0-20)
     - Technical Content (0-30)
     - Demonstration (0-20)
     - Documentation (0-20)
     - Q&A Performance (0-10)
   - Auto-calculated total (0-100)
   - Comments textarea
   - Recommendations textarea
   - Submit scores button

---

## 🔧 SHARED COMPONENTS (Reusable)

- [ ] **Navbar Component**
  - Logo and app name
  - Navigation links (role-based)
  - Notifications bell with badge
  - User profile dropdown
  - Logout button

- [ ] **Sidebar Component**
  - Collapsible/expandable
  - Menu items with icons
  - Active route highlighting
  - Role-based menu items

- [ ] **Modal Component**
  - Reusable dialog box
  - Header, body, footer sections
  - Close button and overlay

- [ ] **Toast Notification Component**
  - Success (green)
  - Error (red)
  - Warning (yellow)
  - Info (blue)
  - Auto-dismiss after 5 seconds

- [ ] **Loading Spinner Component**
  - Fullscreen overlay
  - Inline spinner

- [ ] **Pagination Component**
  - Page numbers
  - Previous/Next buttons
  - Items per page selector

- [ ] **File Upload Component**
  - Drag-and-drop area
  - File browser button
  - Progress bar
  - File validation

- [ ] **Signature Pad Component**
  - Canvas for drawing
  - Clear button
  - Save signature

- [ ] **PDF Viewer Component**
  - Embedded PDF display
  - Page navigation
  - Zoom controls

- [ ] **Chart Components**
  - Line chart
  - Bar chart
  - Pie chart
  - Progress bar

---

## 📊 SUMMARY

### Total Pages by Role:
- **Authentication:** 2 pages
- **Student Portal:** 8 pages
- **Supervisor Portal:** 5 pages
- **Coordinator Portal:** 5 pages
- **Panel Member Portal:** 2 pages

### **GRAND TOTAL: 22 Pages**

### Shared Components: 12 reusable components

---

## 🎨 TECHNOLOGY STACK

### Core:
- React.js 18+
- React Router v6
- Redux Toolkit

### UI/Styling:
- Material-UI (MUI)
- Tailwind CSS
- Framer Motion (animations)

### Forms & Validation:
- React Hook Form
- Zod (validation)

### Data Visualization:
- Chart.js
- React-Chartjs-2

### File Handling:
- React Dropzone
- React PDF Viewer

### Other:
- Axios (HTTP client)
- Date-fns (date formatting)
- React Hot Toast (notifications)
- React Signature Canvas

---

## 📝 IMPLEMENTATION PRIORITY

### Phase 1 (Core Authentication):
1. Login Page
2. Register Page
3. Navbar Component
4. Sidebar Component

### Phase 2 (Student Portal):
5. Student Dashboard
6. Proposal Submission
7. Proposal Status
8. Documents Page

### Phase 3 (Supervisor Portal):
9. Supervisor Dashboard
10. My Students Page
11. Logbook Review
12. Evaluation Page

### Phase 4 (Coordinator Portal):
13. Coordinator Dashboard
14. Proposal Management
15. Defense Management
16. Supervisor Allocation
17. Grade Management

### Phase 5 (Additional Features):
18. Logbook Page (Student)
19. Defense Schedule (Student)
20. Progress Tracking (Student)
21. Panel Dashboard
22. Defense Evaluation (Panel)

---

## ✅ NEXT STEPS

1. Set up React project structure
2. Configure routing with React Router
3. Set up Redux store with slices
4. Create shared components
5. Implement authentication pages
6. Build student portal pages
7. Build supervisor portal pages
8. Build coordinator portal pages
9. Build panel member portal pages
10. Integration testing with backend API
11. UI/UX polish and responsive design
12. Performance optimization

---

**Status:** Ready for Frontend Development 🚀

All backend APIs are complete and tested. Frontend can now be built to consume these APIs.
