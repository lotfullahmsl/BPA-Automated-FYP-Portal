# FYP MANAGEMENT SYSTEM - FRONTEND IMPLEMENTATION GUIDE

**Version:** 1.0  
**Technology Stack:** React.js + Material-UI + Framer Motion  
**Date:** December 7, 2025

---

## 📋 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Color Scheme & Design System](#color-scheme)
3. [Project Structure](#project-structure)
4. [Shared Components](#shared-components)
5. [Phase 0: Authentication Pages](#phase-0)
6. [Phase 1: Student Portal - Proposal](#phase-1)
7. [Phase 2: Supervisor Portal - Evaluation](#phase-2)
8. [Phase 3: Coordinator Portal - Management](#phase-3)
9. [Phase 4: Student Portal - Development](#phase-4)
10. [Phase 5: Panel Member Portal](#phase-5)
11. [API Integration Guide](#api-integration)
12. [State Management](#state-management)
13. [Testing Strategy](#testing)

---

## OVERVIEW

This guide provides complete phase-wise instructions for building the FYP Management System frontend. Each phase includes:
- Exact component structure
- API integration details
- Color scheme usage
- Code examples matching existing style
- Implementation priority

**Key Principles:**
- Maintain existing blue/white color scheme
- Use Framer Motion for animations
- Material-UI icons throughout
- Responsive design (mobile-first)
- Consistent component patterns

---

## COLOR SCHEME & DESIGN SYSTEM

### Color Palette (from existing pages)
```css
:root {
    /* Blues */
    --primary-blue: #1E3A8A;      /* Navy: Headers, buttons */
    --secondary-blue: #3B82F6;    /* Bright: Links, icons */
    --accent-blue: #60A5FA;       /* Light: Gradients, hovers */
    
    /* Whites & Grays */
    --white: #FFFFFF;             /* Cards, forms */
    --off-white: #F8FAFC;         /* Backgrounds */
    --gray-light: #E2E8F0;        /* Borders */
    --gray-medium: #64748B;       /* Subtext */
    --gray-dark: #374151;         /* Labels, body text */
    
    /* Status Colors */
    --error-red: #EF4444;         /* Errors */
    --success-green: #10B981;     /* Success states */
    --warning-yellow: #F59E0B;    /* Warnings */
    --info-blue: #3B82F6;         /* Info messages */
    
    /* Effects */
    --shadow-soft: 0 4px 20px rgba(30, 58, 138, 0.08);
    --border-radius: 8px;
    --transition: all 0.25s ease;
}
```

### Typography
```css
body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 16px;
    line-height: 1.6;
    color: var(--gray-dark);
}

h1 { font-size: 2rem; font-weight: 700; color: var(--primary-blue); }
h2 { font-size: 1.5rem; font-weight: 600; color: var(--primary-blue); }
h3 { font-size: 1.25rem; font-weight: 600; color: var(--gray-dark); }
```

### Button Styles
```css
.btn-primary {
    background: linear-gradient(135deg, var(--primary-blue), var(--secondary-blue));
    color: var(--white);
    padding: 12px 24px;
    border-radius: var(--border-radius);
    font-weight: 600;
    transition: var(--transition);
}

.btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(30, 58, 138, 0.2);
}
```

---

## PROJECT STRUCTURE

```
frontend/
├── public/
│   └── assets/
│       └── university-logo.png
├── src/
│   ├── components/
│   │   ├── shared/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Toast.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── SignaturePad.jsx
│   │   │   ├── PDFViewer.jsx
│   │   │   └── Charts/
│   │   │       ├── LineChart.jsx
│   │   │       ├── BarChart.jsx
│   │   │       └── PieChart.jsx
│   │   └── layout/
│   │       ├── DashboardLayout.jsx
│   │       └── AuthLayout.jsx
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Student/
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── ProposalSubmit.jsx
│   │   │   ├── ProposalStatus.jsx
│   │   │   ├── Logbook.jsx
│   │   │   ├── Defense.jsx
│   │   │   ├── Documents.jsx
│   │   │   ├── Progress.jsx
│   │   │   └── Profile.jsx
│   │   ├── Supervisor/
│   │   │   ├── SupervisorDashboard.jsx
│   │   │   ├── MyStudents.jsx
│   │   │   ├── StudentProgress.jsx
│   │   │   ├── LogbookReview.jsx
│   │   │   └── Evaluation.jsx
│   │   ├── Coordinator/
│   │   │   ├── CoordinatorDashboard.jsx
│   │   │   ├── ProposalManagement.jsx
│   │   │   ├── DefenseManagement.jsx
│   │   │   ├── SupervisorAllocation.jsx
│   │   │   └── GradeManagement.jsx
│   │   └── Panel/
│   │       ├── PanelDashboard.jsx
│   │       └── DefenseEvaluation.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── proposalService.js
│   │   ├── defenseService.js
│   │   └── gradeService.js
│   ├── store/
│   │   ├── index.js
│   │   ├── authSlice.js
│   │   ├── proposalSlice.js
│   │   └── notificationSlice.js
│   ├── utils/
│   │   ├── validators.js
│   │   ├── formatters.js
│   │   └── constants.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useApi.js
│   │   └── useToast.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── package.json
└── vite.config.js
```

---

## SHARED COMPONENTS

### 1. Navbar Component

**File:** `src/components/shared/Navbar.jsx`

**Purpose:** Top navigation bar with logo, notifications, and user menu

**Props:**
- `user` (object): Current user data
- `onLogout` (function): Logout handler

**Features:**
- University logo on left
- "Final Year Project" title in center
- Time display
- Notification bell with badge
- User dropdown menu

**Code Example:**
```jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Notifications, ArrowDropDown, PersonOutline, 
  Settings, Logout, Menu 
} from '@mui/icons-material';
import universityLogo from '../../assets/university-logo.png';
import './Navbar.css';

const Navbar = ({ user, onLogout, onToggleSidebar }) => {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { timeStyle: 'short' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="fyp-header">
      <div className="header-left">
        <img src={universityLogo} alt="Bahria University" className="header-logo" />
        <span className="university-name">Bahria University</span>
        <motion.button
          className="sidebar-toggle"
          onClick={onToggleSidebar}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Menu />
        </motion.button>
      </div>
      
      <div className="header-center">
        <h1>Final Year Project</h1>
      </div>
      
      <div className="header-right">
        <div className="time-container">
          <div className="time-circle">
            <span className="current-time">{currentTime}</span>
          </div>
        </div>
        
        <motion.button 
          className="notification-btn" 
          whileHover={{ scale: 1.05 }}
        >
          <Notifications />
          {notifications.length > 0 && (
            <span className="notification-badge">{notifications.length}</span>
          )}
        </motion.button>
        
        <div className="account-section">
          <motion.button
            className="account-btn"
            onClick={() => setShowDropdown(!showDropdown)}
            whileHover={{ scale: 1.05 }}
          >
            <span className="user-name">{user.name}</span>
            <ArrowDropDown className={showDropdown ? 'rotated' : ''} />
          </motion.button>
          
          <AnimatePresence>
            {showDropdown && (
              <motion.div 
                className="account-dropdown"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <button onClick={() => navigate('/profile')}>
                  <PersonOutline /> Profile
                </button>
                <button onClick={() => navigate('/settings')}>
                  <Settings /> Settings
                </button>
                <button onClick={onLogout} className="logout-btn">
                  <Logout /> Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
```

**CSS:** `src/components/shared/Navbar.css`
```css
.fyp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 32px;
  background: linear-gradient(135deg, var(--primary-blue), var(--secondary-blue));
  color: var(--white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-logo {
  width: 48px;
  height: 48px;
  border-radius: 8px;
  margin-right: 12px;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: var(--error-red);
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

---

### 2. Sidebar Component

**File:** `src/components/shared/Sidebar.jsx`

**Purpose:** Collapsible navigation menu

**Props:**
- `isOpen` (boolean): Sidebar visibility
- `role` (string): User role for menu items
- `onClose` (function): Close handler

**Features:**
- Role-based menu items
- Active route highlighting
- Collapsible on mobile
- Smooth animations

**Code Example:**
```jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Dashboard, Description, Event, Book, BarChart,
  UploadFile, Group, SupervisorAccount, Assignment
} from '@mui/icons-material';
import './Sidebar.css';

const Sidebar = ({ isOpen, role, onClose }) => {
  const menuItems = {
    student: [
      { path: '/student/dashboard', icon: <Dashboard />, label: 'Dashboard' },
      { path: '/student/proposal/submit', icon: <UploadFile />, label: 'Submit Proposal' },
      { path: '/student/proposal/status', icon: <Description />, label: 'Proposal Status' },
      { path: '/student/logbook', icon: <Book />, label: 'Logbook' },
      { path: '/student/defense', icon: <Event />, label: 'Defense' },
      { path: '/student/documents', icon: <Description />, label: 'Documents' },
      { path: '/student/progress', icon: <BarChart />, label: 'Progress' },
    ],
    supervisor: [
      { path: '/supervisor/dashboard', icon: <Dashboard />, label: 'Dashboard' },
      { path: '/supervisor/students', icon: <Group />, label: 'My Students' },
      { path: '/supervisor/logbook', icon: <Book />, label: 'Logbook Review' },
      { path: '/supervisor/evaluate', icon: <Assignment />, label: 'Evaluations' },
    ],
    coordinator: [
      { path: '/coordinator/dashboard', icon: <Dashboard />, label: 'Dashboard' },
      { path: '/coordinator/proposals', icon: <Description />, label: 'Proposals' },
      { path: '/coordinator/defenses', icon: <Event />, label: 'Defenses' },
      { path: '/coordinator/allocation', icon: <SupervisorAccount />, label: 'Allocation' },
      { path: '/coordinator/grades', icon: <BarChart />, label: 'Grades' },
    ],
  };

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
        <nav className="sidebar-nav">
          <ul>
            {menuItems[role]?.map((item, index) => (
              <li key={index}>
                <NavLink 
                  to={item.path}
                  className={({ isActive }) => isActive ? 'active' : ''}
                  onClick={onClose}
                >
                  {item.icon}
                  <span className="nav-text">{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
    </>
  );
};

export default Sidebar;
```

---

### 3. Modal Component

**File:** `src/components/shared/Modal.jsx`

**Purpose:** Reusable dialog box for forms and confirmations

**Props:**
- `isOpen` (boolean): Modal visibility
- `onClose` (function): Close handler
- `title` (string): Modal title
- `children` (node): Modal content
- `size` (string): 'small', 'medium', 'large'

**Code Example:**
```jsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Close } from '@mui/icons-material';
import './Modal.css';

const Modal = ({ isOpen, onClose, title, children, size = 'medium' }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className={`modal-container ${size}`}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
          >
            <div className="modal-header">
              <h2>{title}</h2>
              <button className="modal-close" onClick={onClose}>
                <Close />
              </button>
            </div>
            <div className="modal-body">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Modal;
```

---

### 4. Toast Notification Component

**File:** `src/components/shared/Toast.jsx`

**Purpose:** Display success/error/warning messages

**Features:**
- Auto-dismiss after 5 seconds
- Color-coded by type
- Slide-in animation
- Stack multiple toasts

**Code Example:**
```jsx
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Error, Warning, Info, Close } from '@mui/icons-material';
import './Toast.css';

const Toast = ({ type, message, onClose, duration = 5000 }) => {
  const icons = {
    success: <CheckCircle />,
    error: <Error />,
    warning: <Warning />,
    info: <Info />,
  };

  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <motion.div
      className={`toast toast-${type}`}
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
    >
      <div className="toast-icon">{icons[type]}</div>
      <div className="toast-message">{message}</div>
      <button className="toast-close" onClick={onClose}>
        <Close />
      </button>
    </motion.div>
  );
};

export default Toast;
```

**CSS:**
```css
.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-radius: var(--border-radius);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 300px;
  max-width: 500px;
}

.toast-success {
  background: var(--success-green);
  color: white;
}

.toast-error {
  background: var(--error-red);
  color: white;
}

.toast-warning {
  background: var(--warning-yellow);
  color: white;
}

.toast-info {
  background: var(--info-blue);
  color: white;
}
```

---

### 5. File Upload Component

**File:** `src/components/shared/FileUpload.jsx`

**Purpose:** Drag-and-drop file upload with validation

**Props:**
- `onFileSelect` (function): File selection handler
- `acceptedTypes` (array): Allowed file types
- `maxSize` (number): Max file size in MB
- `multiple` (boolean): Allow multiple files

**Code Example:**
```jsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { CloudUpload, CheckCircle, Error } from '@mui/icons-material';
import './FileUpload.css';

const FileUpload = ({ 
  onFileSelect, 
  acceptedTypes = ['.pdf'], 
  maxSize = 10,
  multiple = false 
}) => {
  const [uploadStatus, setUploadStatus] = useState(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      setUploadStatus({ type: 'error', message: 'Invalid file type or size' });
      return;
    }

    if (acceptedFiles.length > 0) {
      setUploadStatus({ type: 'success', message: 'File selected' });
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedTypes.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    maxSize: maxSize * 1024 * 1024,
    multiple,
  });

  return (
    <div className="file-upload-container">
      <div 
        {...getRootProps()} 
        className={`dropzone ${isDragActive ? 'active' : ''}`}
      >
        <input {...getInputProps()} />
        <CloudUpload className="upload-icon" />
        <p className="upload-text">
          {isDragActive 
            ? 'Drop file here...' 
            : 'Drag & drop file here, or click to browse'}
        </p>
        <p className="upload-hint">
          Accepted: {acceptedTypes.join(', ')} | Max size: {maxSize}MB
        </p>
      </div>

      {uploadStatus && (
        <div className={`upload-status ${uploadStatus.type}`}>
          {uploadStatus.type === 'success' ? <CheckCircle /> : <Error />}
          <span>{uploadStatus.message}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
```

---

### 6. Signature Pad Component

**File:** `src/components/shared/SignaturePad.jsx`

**Purpose:** Digital signature capture for logbook verification

**Props:**
- `onSave` (function): Save signature handler
- `onClear` (function): Clear signature handler

**Code Example:**
```jsx
import React, { useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Clear, Save } from '@mui/icons-material';
import './SignaturePad.css';

const SignaturePad = ({ onSave, onClear }) => {
  const sigPad = useRef(null);

  const handleClear = () => {
    sigPad.current.clear();
    onClear?.();
  };

  const handleSave = () => {
    if (sigPad.current.isEmpty()) {
      alert('Please provide a signature');
      return;
    }
    const dataURL = sigPad.current.toDataURL();
    onSave(dataURL);
  };

  return (
    <div className="signature-pad-container">
      <div className="signature-canvas-wrapper">
        <SignatureCanvas
          ref={sigPad}
          canvasProps={{
            className: 'signature-canvas',
            width: 500,
            height: 200,
          }}
        />
      </div>
      <div className="signature-actions">
        <button className="btn-secondary" onClick={handleClear}>
          <Clear /> Clear
        </button>
        <button className="btn-primary" onClick={handleSave}>
          <Save /> Save Signature
        </button>
      </div>
    </div>
  );
};

export default SignaturePad;
```

---

## PHASE 0: AUTHENTICATION PAGES

### Login Page (Already Exists)

**File:** `src/pages/Login.jsx`

**Status:** ✅ Already implemented with correct styling

**Backend API:**
- `POST /api/auth/login`

**Required Changes:**
1. Update API integration to use real backend
2. Add role-based redirect logic
3. Store JWT token in localStorage

**API Integration:**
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
    } else {
      setError(data.error || 'Login failed');
    }
  } catch (err) {
    setError('Network error. Please try again.');
  } finally {
    setIsLoading(false);
  }
};
```

---

### Register Page

**File:** `src/pages/Register.jsx`

**Purpose:** Multi-role registration form

**Backend API:**
- `POST /api/auth/register`

**Features:**
- Role selection (Student/Faculty)
- Conditional fields based on role
- Password strength indicator
- Form validation
- Success redirect to login

**Code Structure:**
```jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Email, Lock, Person, School, Badge, 
  Visibility, VisibilityOff 
} from '@mui/icons-material';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: 'student',
    // Student fields
    registrationNumber: '',
    program: '',
    semester: '',
    cgpa: '',
    // Faculty fields
    employeeId: '',
    designation: '',
    department: '',
  });
  
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    
    // Email validation
    if (!formData.email.includes('@')) {
      newErrors.email = 'Invalid email format';
    }
    
    // Password validation
    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    // Role-specific validation
    if (formData.role === 'student') {
      if (!formData.registrationNumber) {
        newErrors.registrationNumber = 'Registration number required';
      }
      if (formData.cgpa < 0 || formData.cgpa > 4) {
        newErrors.cgpa = 'CGPA must be between 0 and 4';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Registration successful! Please login.');
        navigate('/login');
      } else {
        setErrors({ submit: data.error });
      }
    } catch (err) {
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-container">
      <motion.div 
        className="register-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2>Create Account</h2>
        
        <form onSubmit={handleSubmit}>
          {/* Role Selection */}
          <div className="form-group">
            <label>I am a:</label>
            <div className="role-selector">
              <button
                type="button"
                className={formData.role === 'student' ? 'active' : ''}
                onClick={() => setFormData({ ...formData, role: 'student' })}
              >
                Student
              </button>
              <button
                type="button"
                className={formData.role === 'supervisor' ? 'active' : ''}
                onClick={() => setFormData({ ...formData, role: 'supervisor' })}
              >
                Faculty
              </button>
            </div>
          </div>

          {/* Common Fields */}
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="user@bahria.edu.pk"
              required
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          {/* Conditional Fields - Student */}
          {formData.role === 'student' && (
            <>
              <div className="form-group">
                <label>Registration Number</label>
                <input
                  type="text"
                  value={formData.registrationNumber}
                  onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  placeholder="01-111-191-001"
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Program</label>
                  <select
                    value={formData.program}
                    onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                    required
                  >
                    <option value="">Select Program</option>
                    <option value="BS Software Engineering">BS Software Engineering</option>
                    <option value="BS Computer Science">BS Computer Science</option>
                    <option value="BS Information Technology">BS Information Technology</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Semester</label>
                  <input
                    type="number"
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    min="1"
                    max="8"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.cgpa}
                  onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                  min="0"
                  max="4"
                  required
                />
                {errors.cgpa && <span className="error">{errors.cgpa}</span>}
              </div>
            </>
          )}

          {/* Conditional Fields - Faculty */}
          {formData.role === 'supervisor' && (
            <>
              <div className="form-group">
                <label>Employee ID</label>
                <input
                  type="text"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="e.g., Assistant Professor"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  required
                />
              </div>
            </>
          )}

          {/* Password Fields */}
          <div className="form-group">
            <label>Password</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </button>
            </div>
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              required
            />
            {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
          </div>

          {errors.submit && (
            <div className="error-message">{errors.submit}</div>
          )}

          <button 
            type="submit" 
            className="btn-primary" 
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="login-link">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
```

---

## PHASE 1: STUDENT PORTAL - PROPOSAL SUBMISSION

### 1. Proposal Submission Page

**File:** `src/pages/Student/ProposalSubmit.jsx`

**Purpose:** Multi-step proposal submission form with auto-save

**Backend APIs:**
- `POST /api/proposals` - Create/update draft
- `POST /api/proposals/:id/submit` - Final submission
- `POST /api/documents/upload` - Upload PDF

**Features:**
- 4-step wizard (Project Info → Problem & Objectives → Methodology → Document Upload)
- Auto-save every 30 seconds
- Progress indicator
- Form validation
- PDF upload with drag-and-drop
- Save as draft functionality

**Code Structure:**
```jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowBack, ArrowForward, Save, Send, 
  CheckCircle, CloudUpload 
} from '@mui/icons-material';
import FileUpload from '../../components/shared/FileUpload';
import './ProposalSubmit.css';

const ProposalSubmit = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [proposalId, setProposalId] = useState(null);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    domain: '',
    problemStatement: '',
    objectives: '',
    methodology: '',
    expectedOutcomes: '',
    document: null,
  });

  const [errors, setErrors] = useState({});

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (formData.title || formData.problemStatement) {
        handleSaveDraft();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [formData]);

  const handleSaveDraft = async () => {
    try {
      const token = localStorage.getItem('token');
      const url = proposalId 
        ? `http://localhost:5000/api/proposals/${proposalId}`
        : 'http://localhost:5000/api/proposals';
      
      const response = await fetch(url, {
        method: proposalId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          status: 'draft',
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setProposalId(data.proposal_id);
        setLastSaved(new Date());
      }
    } catch (err) {
      console.error('Auto-save failed:', err);
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 1:
        if (!formData.title || formData.title.length < 10) {
          newErrors.title = 'Title must be at least 10 characters';
        }
        if (!formData.domain) {
          newErrors.domain = 'Domain is required';
        }
        break;
      
      case 2:
        if (!formData.problemStatement || formData.problemStatement.length < 100) {
          newErrors.problemStatement = 'Problem statement must be at least 100 characters';
        }
        if (!formData.objectives || formData.objectives.length < 50) {
          newErrors.objectives = 'Objectives must be at least 50 characters';
        }
        break;
      
      case 3:
        if (!formData.methodology || formData.methodology.length < 100) {
          newErrors.methodology = 'Methodology must be at least 100 characters';
        }
        break;
      
      case 4:
        if (!formData.document) {
          newErrors.document = 'Please upload proposal document';
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      handleSaveDraft();
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleFileSelect = (file) => {
    setFormData({ ...formData, document: file });
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;
    
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      
      // Upload document first
      const formDataObj = new FormData();
      formDataObj.append('file', formData.document);
      formDataObj.append('document_type', 'proposal');
      formDataObj.append('group_id', 45); // Get from user context
      
      const uploadResponse = await fetch('http://localhost:5000/api/documents/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataObj,
      });
      
      const uploadData = await uploadResponse.json();
      
      if (!uploadData.success) {
        throw new Error('Document upload failed');
      }
      
      // Submit proposal
      const submitResponse = await fetch(
        `http://localhost:5000/api/proposals/${proposalId}/submit`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );
      
      const submitData = await submitResponse.json();
      
      if (submitData.success) {
        alert('Proposal submitted successfully!');
        navigate('/student/proposal/status');
      }
    } catch (err) {
      alert('Submission failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="step-content">
            <h3>Step 1: Project Information</h3>
            
            <div className="form-group">
              <label>Project Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter your project title (min 10 characters)"
                maxLength={500}
              />
              {errors.title && <span className="error">{errors.title}</span>}
              <span className="char-count">{formData.title.length}/500</span>
            </div>
            
            <div className="form-group">
              <label>Domain *</label>
              <select
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              >
                <option value="">Select Domain</option>
                <option value="Machine Learning">Machine Learning</option>
                <option value="Web Development">Web Development</option>
                <option value="Mobile Development">Mobile Development</option>
                <option value="IoT">Internet of Things</option>
                <option value="Blockchain">Blockchain</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Data Science">Data Science</option>
              </select>
              {errors.domain && <span className="error">{errors.domain}</span>}
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="step-content">
            <h3>Step 2: Problem Statement & Objectives</h3>
            
            <div className="form-group">
              <label>Problem Statement *</label>
              <textarea
                value={formData.problemStatement}
                onChange={(e) => setFormData({ ...formData, problemStatement: e.target.value })}
                placeholder="Describe the problem your project aims to solve (min 100 characters)"
                rows={6}
              />
              {errors.problemStatement && <span className="error">{errors.problemStatement}</span>}
              <span className="char-count">{formData.problemStatement.length} characters</span>
            </div>
            
            <div className="form-group">
              <label>Objectives *</label>
              <textarea
                value={formData.objectives}
                onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                placeholder="List your project objectives (min 50 characters)"
                rows={6}
              />
              {errors.objectives && <span className="error">{errors.objectives}</span>}
              <span className="char-count">{formData.objectives.length} characters</span>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="step-content">
            <h3>Step 3: Methodology & Expected Outcomes</h3>
            
            <div className="form-group">
              <label>Methodology *</label>
              <textarea
                value={formData.methodology}
                onChange={(e) => setFormData({ ...formData, methodology: e.target.value })}
                placeholder="Describe your approach and methodology (min 100 characters)"
                rows={8}
              />
              {errors.methodology && <span className="error">{errors.methodology}</span>}
              <span className="char-count">{formData.methodology.length} characters</span>
            </div>
            
            <div className="form-group">
              <label>Expected Outcomes</label>
              <textarea
                value={formData.expectedOutcomes}
                onChange={(e) => setFormData({ ...formData, expectedOutcomes: e.target.value })}
                placeholder="What are the expected outcomes of your project?"
                rows={4}
              />
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="step-content">
            <h3>Step 4: Upload Proposal Document</h3>
            
            <FileUpload
              onFileSelect={handleFileSelect}
              acceptedTypes={['.pdf']}
              maxSize={10}
            />
            
            {formData.document && (
              <div className="file-selected">
                <CheckCircle className="success-icon" />
                <span>{formData.document.name}</span>
                <span className="file-size">
                  ({(formData.document.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
            )}
            
            {errors.document && <span className="error">{errors.document}</span>}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="proposal-submit-container">
      <div className="proposal-header">
        <h2>Submit FYP Proposal</h2>
        {lastSaved && (
          <span className="auto-save-indicator">
            <Save className="save-icon" />
            Last saved: {lastSaved.toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Progress Indicator */}
      <div className="progress-steps">
        {[1, 2, 3, 4].map((step) => (
          <div 
            key={step}
            className={`step ${currentStep >= step ? 'active' : ''} ${currentStep > step ? 'completed' : ''}`}
          >
            <div className="step-number">{step}</div>
            <div className="step-label">
              {step === 1 && 'Project Info'}
              {step === 2 && 'Problem & Objectives'}
              {step === 3 && 'Methodology'}
              {step === 4 && 'Document Upload'}
            </div>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="step-container"
      >
        {renderStep()}
      </motion.div>

      {/* Navigation Buttons */}
      <div className="step-actions">
        {currentStep > 1 && (
          <button className="btn-secondary" onClick={handleBack}>
            <ArrowBack /> Back
          </button>
        )}
        
        <button className="btn-secondary" onClick={handleSaveDraft}>
          <Save /> Save Draft
        </button>
        
        {currentStep < 4 ? (
          <button className="btn-primary" onClick={handleNext}>
            Next <ArrowForward />
          </button>
        ) : (
          <button 
            className="btn-primary" 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : (
              <>
                <Send /> Submit Proposal
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProposalSubmit;
```

---

### 2. Proposal Status Page

**File:** `src/pages/Student/ProposalStatus.jsx`

**Purpose:** View proposal status, plagiarism report, and evaluations

**Backend APIs:**
- `GET /api/proposals/:id` - Get proposal details
- `GET /api/proposals/:id/plagiarism` - Get plagiarism report
- `GET /api/proposals/:id/evaluations` - Get panel evaluations

**Key Features:**
- Status timeline visualization
- Plagiarism score card (color-coded)
- Panel members list
- Evaluation scores table
- Faculty feedback comments
- Download proposal PDF button

**Status Timeline States:**
1. Draft (gray)
2. Submitted (blue)
3. Under Review (yellow)
4. Approved (green)
5. Rejected (red)
6. Revision Required (orange)

**Code Example:**
```jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, Cancel, HourglassEmpty, Edit,
  Download, Warning, Info
} from '@mui/icons-material';
import './ProposalStatus.css';

const ProposalStatus = () => {
  const [proposal, setProposal] = useState(null);
  const [plagiarismReport, setPlagiarismReport] = useState(null);
  const [evaluations, setEvaluations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchProposalData();
  }, []);

  const fetchProposalData = async () => {
    try {
      const token = localStorage.getItem('token');
      const proposalId = 78; // Get from context
      
      // Fetch proposal
      const propResponse = await fetch(
        `http://localhost:5000/api/proposals/${proposalId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const propData = await propResponse.json();
      setProposal(propData.proposal);
      
      // Fetch plagiarism report
      const plagResponse = await fetch(
        `http://localhost:5000/api/proposals/${proposalId}/plagiarism`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const plagData = await plagResponse.json();
      setPlagiarismReport(plagData.report);
      
      // Fetch evaluations
      const evalResponse = await fetch(
        `http://localhost:5000/api/proposals/${proposalId}/evaluations`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const evalData = await evalResponse.json();
      setEvaluations(evalData.evaluations);
      
      setIsLoading(false);
    } catch (err) {
      console.error('Failed to fetch proposal data:', err);
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle className="status-icon success" />;
      case 'rejected': return <Cancel className="status-icon error" />;
      case 'under_review': return <HourglassEmpty className="status-icon warning" />;
      case 'revision_required': return <Edit className="status-icon warning" />;
      default: return <Info className="status-icon info" />;
    }
  };

  const getPlagiarismColor = (score) => {
    if (score < 15) return 'success';
    if (score < 25) return 'warning';
    return 'error';
  };

  if (isLoading) {
    return <div className="loading">Loading proposal status...</div>;
  }

  return (
    <div className="proposal-status-container">
      <h2>Proposal Status</h2>

      {/* Status Timeline */}
      <div className="status-timeline">
        <div className={`timeline-item ${proposal.status === 'draft' ? 'active' : 'completed'}`}>
          <div className="timeline-marker">1</div>
          <div className="timeline-content">
            <h4>Draft</h4>
            <p>{proposal.created_at}</p>
          </div>
        </div>
        
        <div className={`timeline-item ${proposal.status === 'submitted' ? 'active' : proposal.submission_date ? 'completed' : ''}`}>
          <div className="timeline-marker">2</div>
          <div className="timeline-content">
            <h4>Submitted</h4>
            <p>{proposal.submission_date || 'Pending'}</p>
          </div>
        </div>
        
        <div className={`timeline-item ${proposal.status === 'under_review' ? 'active' : ''}`}>
          <div className="timeline-marker">3</div>
          <div className="timeline-content">
            <h4>Under Review</h4>
            <p>{proposal.status === 'under_review' ? 'In Progress' : 'Pending'}</p>
          </div>
        </div>
        
        <div className={`timeline-item ${proposal.status === 'approved' ? 'active completed' : ''}`}>
          <div className="timeline-marker">4</div>
          <div className="timeline-content">
            <h4>Approved</h4>
            <p>{proposal.approval_date || 'Pending'}</p>
          </div>
        </div>
      </div>

      {/* Current Status Card */}
      <motion.div 
        className="status-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {getStatusIcon(proposal.status)}
        <h3>Status: {proposal.status.replace('_', ' ').toUpperCase()}</h3>
        <p className="proposal-title">{proposal.title}</p>
        {proposal.rejection_reason && (
          <div className="rejection-reason">
            <Warning /> {proposal.rejection_reason}
          </div>
        )}
      </motion.div>

      {/* Plagiarism Report Card */}
      {plagiarismReport && (
        <motion.div 
          className={`plagiarism-card ${getPlagiarismColor(plagiarismReport.similarity_score)}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h3>Plagiarism Report</h3>
          <div className="plagiarism-score">
            <div className="score-circle">
              {plagiarismReport.similarity_score}%
            </div>
            <div className="score-label">Similarity Score</div>
          </div>
          {plagiarismReport.report_url && (
            <a 
              href={plagiarismReport.report_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              View Full Report
            </a>
          )}
        </motion.div>
      )}

      {/* Panel Evaluations */}
      {evaluations.length > 0 && (
        <motion.div 
          className="evaluations-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3>Panel Evaluations</h3>
          <table className="evaluations-table">
            <thead>
              <tr>
                <th>Evaluator</th>
                <th>Problem Clarity</th>
                <th>Objectives</th>
                <th>Methodology</th>
                <th>Innovation</th>
                <th>Total Score</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {evaluations.map((eval, index) => (
                <tr key={index}>
                  <td>{eval.evaluator_name}</td>
                  <td>{eval.problem_clarity_score}/20</td>
                  <td>{eval.objectives_clarity_score}/15</td>
                  <td>{eval.methodology_soundness_score}/25</td>
                  <td>{eval.innovation_feasibility_score}/20</td>
                  <td className="total-score">{eval.total_score}/100</td>
                  <td>
                    <span className={`recommendation ${eval.recommendation}`}>
                      {eval.recommendation}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="average-score">
            Average Score: {(evaluations.reduce((sum, e) => sum + e.total_score, 0) / evaluations.length).toFixed(2)}/100
          </div>
        </motion.div>
      )}

      {/* Faculty Comments */}
      {evaluations.some(e => e.comments) && (
        <div className="comments-section">
          <h3>Faculty Feedback</h3>
          {evaluations.map((eval, index) => (
            eval.comments && (
              <div key={index} className="comment-card">
                <h4>{eval.evaluator_name}</h4>
                <p>{eval.comments}</p>
              </div>
            )
          ))}
        </div>
      )}

      {/* Download Button */}
      <button className="btn-primary download-btn">
        <Download /> Download Proposal PDF
      </button>
    </div>
  );
};

export default ProposalStatus;
```

---

## PHASE 2: SUPERVISOR PORTAL - EVALUATION

### 1. Supervisor Dashboard

**File:** `src/pages/Supervisor/SupervisorDashboard.jsx`

**Backend APIs:**
- `GET /api/supervisor/statistics` - Dashboard stats
- `GET /api/supervisor/:id/students` - Assigned students
- `GET /api/logbook/pending` - Pending verifications

**Key Metrics:**
- Total students assigned
- Average progress percentage
- Pending evaluations count
- Upcoming meetings
- Recent activity feed

---

### 2. Evaluation Page

**File:** `src/pages/Supervisor/Evaluation.jsx`

**Purpose:** Evaluate proposal with scoring rubric

**Backend API:**
- `POST /api/proposals/:id/evaluate`

**Scoring Rubric:**
- Problem Clarity: 0-20 points
- Objectives Clarity: 0-15 points
- Methodology Soundness: 0-25 points
- Innovation/Feasibility: 0-20 points
- Literature Review: 0-10 points
- Presentation Quality: 0-10 points
- **Total: 0-100 points**

**Code Example:**
```jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Description } from '@mui/icons-material';
import PDFViewer from '../../components/shared/PDFViewer';
import './Evaluation.css';

const Evaluation = ({ proposalId }) => {
  const [proposal, setProposal] = useState(null);
  const [scores, setScores] = useState({
    problem_clarity_score: 0,
    objectives_clarity_score: 0,
    methodology_soundness_score: 0,
    innovation_feasibility_score: 0,
    literature_review_score: 0,
    presentation_quality_score: 0,
  });
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('approve');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);

  const handleScoreChange = (field, value) => {
    setScores({ ...scores, [field]: parseInt(value) || 0 });
  };

  const handleSubmit = async () => {
    if (totalScore === 0) {
      alert('Please provide scores');
      return;
    }

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `http://localhost:5000/api/proposals/${proposalId}/evaluate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...scores,
            total_score: totalScore,
            comments,
            recommendation,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        alert('Evaluation submitted successfully!');
        window.location.href = '/supervisor/dashboard';
      }
    } catch (err) {
      alert('Submission failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="evaluation-container">
      <h2>Evaluate Proposal</h2>

      <div className="evaluation-layout">
        {/* Left: PDF Viewer */}
        <div className="pdf-section">
          <PDFViewer documentUrl={proposal?.document_url} />
        </div>

        {/* Right: Evaluation Form */}
        <div className="form-section">
          <div className="scoring-rubric">
            <h3>Scoring Rubric</h3>

            <div className="score-item">
              <label>Problem Clarity (0-20)</label>
              <input
                type="number"
                min="0"
                max="20"
                value={scores.problem_clarity_score}
                onChange={(e) => handleScoreChange('problem_clarity_score', e.target.value)}
              />
            </div>

            <div className="score-item">
              <label>Objectives Clarity (0-15)</label>
              <input
                type="number"
                min="0"
                max="15"
                value={scores.objectives_clarity_score}
                onChange={(e) => handleScoreChange('objectives_clarity_score', e.target.value)}
              />
            </div>

            <div className="score-item">
              <label>Methodology Soundness (0-25)</label>
              <input
                type="number"
                min="0"
                max="25"
                value={scores.methodology_soundness_score}
                onChange={(e) => handleScoreChange('methodology_soundness_score', e.target.value)}
              />
            </div>

            <div className="score-item">
              <label>Innovation/Feasibility (0-20)</label>
              <input
                type="number"
                min="0"
                max="20"
                value={scores.innovation_feasibility_score}
                onChange={(e) => handleScoreChange('innovation_feasibility_score', e.target.value)}
              />
            </div>

            <div className="score-item">
              <label>Literature Review (0-10)</label>
              <input
                type="number"
                min="0"
                max="10"
                value={scores.literature_review_score}
                onChange={(e) => handleScoreChange('literature_review_score', e.target.value)}
              />
            </div>

            <div className="score-item">
              <label>Presentation Quality (0-10)</label>
              <input
                type="number"
                min="0"
                max="10"
                value={scores.presentation_quality_score}
                onChange={(e) => handleScoreChange('presentation_quality_score', e.target.value)}
              />
            </div>

            <div className="total-score-display">
              <h4>Total Score: {totalScore}/100</h4>
              <div className="score-bar">
                <div 
                  className="score-fill" 
                  style={{ width: `${totalScore}%` }}
                />
              </div>
            </div>
          </div>

          <div className="comments-section">
            <label>Comments & Feedback</label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Provide detailed feedback..."
              rows={6}
            />
          </div>

          <div className="recommendation-section">
            <label>Recommendation</label>
            <select
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
            >
              <option value="approve">Approve</option>
              <option value="reject">Reject</option>
              <option value="revision_required">Revision Required</option>
            </select>
          </div>

          <button
            className="btn-primary submit-btn"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : (
              <>
                <Send /> Submit Evaluation
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Evaluation;
```

---

## PHASE 3: COORDINATOR PORTAL - MANAGEMENT

### 1. Coordinator Dashboard

**File:** `src/pages/Coordinator/CoordinatorDashboard.jsx`

**Backend API:**
- `GET /api/coordinator/statistics`

**Key Metrics:**
- Total students, groups, proposals
- Phase distribution pie chart
- Progress trend line chart
- Grade distribution histogram
- Supervisor load bar chart

---

### 2. Defense Management Page

**File:** `src/pages/Coordinator/DefenseManagement.jsx`

**Purpose:** Schedule and manage defense sessions

**Backend APIs:**
- `GET /api/defenses` - Get all defenses
- `POST /api/defenses` - Schedule defense
- `GET /api/faculty/availability` - Check conflicts
- `POST /api/defenses/:id/panels` - Assign panel

**Features:**
- Full calendar component (monthly view)
- Color-coded defense blocks (Initial=blue, Midterm=yellow, Final=green)
- Add/Edit Defense modal
- Room conflict detection
- Panel member multi-select
- Drag-and-drop scheduling
- Unscheduled groups sidebar

**Code Example:**
```jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Add, Event, Room, Group as GroupIcon } from '@mui/icons-material';
import Modal from '../../components/shared/Modal';
import './DefenseManagement.css';

const DefenseManagement = () => {
  const [defenses, setDefenses] = useState([]);
  const [unscheduledGroups, setUnscheduledGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [formData, setFormData] = useState({
    group_id: '',
    defense_type: 'initial',
    defense_date: '',
    defense_time: '',
    location: '',
    duration_minutes: 60,
    panel_members: [],
  });

  const defenseTypes = [
    { value: 'initial', label: 'Initial Defense', weight: 30, color: '#3B82F6' },
    { value: 'midterm', label: 'Midterm Defense', weight: 30, color: '#F59E0B' },
    { value: 'final', label: 'Final Defense', weight: 40, color: '#10B981' },
  ];

  const rooms = [
    'Room D-201', 'Room D-202', 'Room D-205', 'Room D-230',
    'Lab A-101', 'Lab A-102', 'Conference Room'
  ];

  const handleScheduleDefense = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/defenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        alert('Defense scheduled successfully!');
        setShowModal(false);
        fetchDefenses();
      } else if (data.conflict) {
        alert(`Conflict detected: ${data.conflict}`);
      }
    } catch (err) {
      alert('Failed to schedule defense');
    }
  };

  return (
    <div className="defense-management-container">
      <div className="header">
        <h2>Defense Management</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Add /> Schedule Defense
        </button>
      </div>

      <div className="defense-layout">
        {/* Left: Calendar */}
        <div className="calendar-section">
          <div className="calendar-header">
            <button>← Previous</button>
            <h3>December 2025</h3>
            <button>Next →</button>
          </div>

          <div className="calendar-grid">
            {/* Calendar implementation */}
            {/* Each defense block shows: Group ID, Type, Time, Room */}
          </div>
        </div>

        {/* Right: Unscheduled Groups */}
        <div className="unscheduled-sidebar">
          <h3>Unscheduled Groups</h3>
          <div className="groups-list">
            {unscheduledGroups.map((group) => (
              <div key={group.group_id} className="group-card">
                <GroupIcon />
                <div>
                  <h4>Group {group.group_id}</h4>
                  <p>{group.title}</p>
                </div>
                <button onClick={() => {
                  setFormData({ ...formData, group_id: group.group_id });
                  setShowModal(true);
                }}>
                  Schedule
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Schedule Defense Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Schedule Defense"
        size="large"
      >
        <div className="defense-form">
          <div className="form-group">
            <label>Group</label>
            <select
              value={formData.group_id}
              onChange={(e) => setFormData({ ...formData, group_id: e.target.value })}
            >
              <option value="">Select Group</option>
              {unscheduledGroups.map((group) => (
                <option key={group.group_id} value={group.group_id}>
                  Group {group.group_id} - {group.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Defense Type</label>
            <div className="defense-type-selector">
              {defenseTypes.map((type) => (
                <button
                  key={type.value}
                  className={formData.defense_type === type.value ? 'active' : ''}
                  style={{ borderColor: type.color }}
                  onClick={() => setFormData({ ...formData, defense_type: type.value })}
                >
                  {type.label}
                  <span className="weight">({type.weight}%)</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={formData.defense_date}
                onChange={(e) => setFormData({ ...formData, defense_date: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                value={formData.defense_time}
                onChange={(e) => setFormData({ ...formData, defense_time: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Room</label>
            <select
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            >
              <option value="">Select Room</option>
              {rooms.map((room) => (
                <option key={room} value={room}>{room}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Duration (minutes)</label>
            <input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
              min="30"
              max="180"
              step="15"
            />
          </div>

          <div className="form-group">
            <label>Panel Members (Select 3-5)</label>
            {/* Multi-select for faculty */}
          </div>

          <button className="btn-primary" onClick={handleScheduleDefense}>
            <Event /> Schedule Defense
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default DefenseManagement;
```

---

### 3. Grade Management Page

**File:** `src/pages/Coordinator/GradeManagement.jsx`

**Purpose:** View and finalize all student grades

**Backend APIs:**
- `GET /api/coordinator/grades` - Get all grades
- `POST /api/grades/calculate` - Calculate final grade
- `PUT /api/grades/:studentId` - Update grade
- `POST /api/grades/finalize` - Lock all grades

**Grade Components:**
- Proposal Defense: 10%
- SRS: 10%
- Supervisor: 20%
- Initial Defense: 10%
- Midterm Defense: 15%
- Final Defense: 25%
- Final Thesis: 10%
- **Total: 100%**

**Letter Grades:**
- A: 85-100
- B+: 80-84
- B: 75-79
- C+: 70-74
- C: 60-69
- F: 0-59

**Code Example:**
```jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, Lock, Edit } from '@mui/icons-material';
import './GradeManagement.css';

const GradeManagement = () => {
  const [grades, setGrades] = useState([]);
  const [isFinalized, setIsFinalized] = useState(false);

  const calculateLetterGrade = (total) => {
    if (total >= 85) return 'A';
    if (total >= 80) return 'B+';
    if (total >= 75) return 'B';
    if (total >= 70) return 'C+';
    if (total >= 60) return 'C';
    return 'F';
  };

  const handleFinalizeGrades = async () => {
    if (!window.confirm('Are you sure? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/grades/finalize', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        alert('Grades finalized successfully!');
        setIsFinalized(true);
      }
    } catch (err) {
      alert('Failed to finalize grades');
    }
  };

  const exportToCSV = () => {
    const csv = [
      ['Student', 'Proposal', 'SRS', 'Supervisor', 'Initial', 'Midterm', 'Final', 'Thesis', 'Total', 'Grade'],
      ...grades.map(g => [
        g.student_name,
        g.proposal_defense_score,
        g.srs_score,
        g.supervisor_score,
        g.initial_defense_score,
        g.midterm_defense_score,
        g.final_defense_score,
        g.final_thesis_score,
        g.total_score,
        g.letter_grade,
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fyp_grades.csv';
    a.click();
  };

  return (
    <div className="grade-management-container">
      <div className="header">
        <h2>Grade Management</h2>
        <div className="actions">
          <button className="btn-secondary" onClick={exportToCSV}>
            <Download /> Export CSV
          </button>
          <button 
            className="btn-primary" 
            onClick={handleFinalizeGrades}
            disabled={isFinalized}
          >
            <Lock /> Finalize Grades
          </button>
        </div>
      </div>

      <div className="grades-table-container">
        <table className="grades-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Proposal<br/>(10%)</th>
              <th>SRS<br/>(10%)</th>
              <th>Supervisor<br/>(20%)</th>
              <th>Initial<br/>(10%)</th>
              <th>Midterm<br/>(15%)</th>
              <th>Final<br/>(25%)</th>
              <th>Thesis<br/>(10%)</th>
              <th>Total<br/>(100%)</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {grades.map((grade, index) => (
              <tr key={index}>
                <td className="student-name">{grade.student_name}</td>
                <td className={grade.proposal_defense_score ? '' : 'missing'}>
                  {grade.proposal_defense_score || '-'}
                </td>
                <td className={grade.srs_score ? '' : 'missing'}>
                  {grade.srs_score || '-'}
                </td>
                <td className={grade.supervisor_score ? '' : 'missing'}>
                  {grade.supervisor_score || '-'}
                </td>
                <td className={grade.initial_defense_score ? '' : 'missing'}>
                  {grade.initial_defense_score || '-'}
                </td>
                <td className={grade.midterm_defense_score ? '' : 'missing'}>
                  {grade.midterm_defense_score || '-'}
                </td>
                <td className={grade.final_defense_score ? '' : 'missing'}>
                  {grade.final_defense_score || '-'}
                </td>
                <td className={grade.final_thesis_score ? '' : 'missing'}>
                  {grade.final_thesis_score || '-'}
                </td>
                <td className="total-score">
                  <strong>{grade.total_score.toFixed(2)}</strong>
                </td>
                <td>
                  <span className={`letter-grade grade-${grade.letter_grade}`}>
                    {grade.letter_grade}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Grade Distribution Chart */}
      <div className="grade-distribution">
        <h3>Grade Distribution</h3>
        {/* Bar chart showing count of each letter grade */}
      </div>
    </div>
  );
};

export default GradeManagement;
```

---

## API INTEGRATION GUIDE

### API Service Setup

**File:** `src/services/api.js`

```jsx
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

### Authentication Service

**File:** `src/services/authService.js`

```jsx
import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.success) {
      localStorage.setItem('token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    return response;
  },

  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },
};
```

---

### Proposal Service

**File:** `src/services/proposalService.js`

```jsx
import api from './api';

export const proposalService = {
  createProposal: async (proposalData) => {
    return await api.post('/proposals', proposalData);
  },

  updateProposal: async (proposalId, proposalData) => {
    return await api.put(`/proposals/${proposalId}`, proposalData);
  },

  submitProposal: async (proposalId) => {
    return await api.post(`/proposals/${proposalId}/submit`);
  },

  getProposal: async (proposalId) => {
    return await api.get(`/proposals/${proposalId}`);
  },

  getPlagiarismReport: async (proposalId) => {
    return await api.get(`/proposals/${proposalId}/plagiarism`);
  },

  getEvaluations: async (proposalId) => {
    return await api.get(`/proposals/${proposalId}/evaluations`);
  },

  evaluateProposal: async (proposalId, evaluationData) => {
    return await api.post(`/proposals/${proposalId}/evaluate`, evaluationData);
  },

  uploadDocument: async (file, documentType, groupId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', documentType);
    formData.append('group_id', groupId);

    return await api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
```

---

### Defense Service

**File:** `src/services/defenseService.js`

```jsx
import api from './api';

export const defenseService = {
  getAllDefenses: async () => {
    return await api.get('/defenses');
  },

  getStudentDefenses: async (studentId) => {
    return await api.get(`/defenses/student/${studentId}`);
  },

  scheduleDefense: async (defenseData) => {
    return await api.post('/defenses', defenseData);
  },

  updateDefense: async (defenseId, defenseData) => {
    return await api.put(`/defenses/${defenseId}`, defenseData);
  },

  submitDefenseScores: async (defenseId, scores) => {
    return await api.post(`/defenses/${defenseId}/scores`, scores);
  },

  getDefenseScores: async (defenseId) => {
    return await api.get(`/defenses/${defenseId}/scores`);
  },
};
```

---

### Grade Service

**File:** `src/services/gradeService.js`

```jsx
import api from './api';

export const gradeService = {
  getAllGrades: async () => {
    return await api.get('/coordinator/grades');
  },

  getStudentGrade: async (studentId) => {
    return await api.get(`/grades/${studentId}`);
  },

  calculateGrade: async (studentId) => {
    return await api.post('/grades/calculate', { student_id: studentId });
  },

  updateGrade: async (studentId, gradeData) => {
    return await api.put(`/grades/${studentId}`, gradeData);
  },

  finalizeGrades: async () => {
    return await api.post('/grades/finalize');
  },
};
```

---

## STATE MANAGEMENT WITH REDUX

### Store Setup

**File:** `src/store/index.js`

```jsx
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import proposalReducer from './proposalSlice';
import notificationReducer from './notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    proposal: proposalReducer,
    notification: notificationReducer,
  },
});
```

---

### Auth Slice

**File:** `src/store/authSlice.js`

```jsx
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
```

---

### Notification Slice

**File:** `src/store/notificationSlice.js`

```jsx
import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    toasts: [],
  },
  reducers: {
    addToast: (state, action) => {
      state.toasts.push({
        id: Date.now(),
        ...action.payload,
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter(toast => toast.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = notificationSlice.actions;
export default notificationSlice.reducer;
```

---

## CUSTOM HOOKS

### useAuth Hook

**File:** `src/hooks/useAuth.js`

```jsx
import { useSelector, useDispatch } from 'react-redux';
import { setCredentials, logout } from '../store/authSlice';
import { authService } from '../services/authService';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const login = async (email, password) => {
    const response = await authService.login(email, password);
    if (response.success) {
      dispatch(setCredentials({
        user: response.user,
        token: response.access_token,
      }));
    }
    return response;
  };

  const logoutUser = () => {
    dispatch(logout());
    authService.logout();
  };

  return {
    user,
    isAuthenticated,
    login,
    logout: logoutUser,
  };
};
```

---

### useToast Hook

**File:** `src/hooks/useToast.js`

```jsx
import { useDispatch } from 'react-redux';
import { addToast } from '../store/notificationSlice';

export const useToast = () => {
  const dispatch = useDispatch();

  const showToast = (type, message) => {
    dispatch(addToast({ type, message }));
  };

  return {
    success: (message) => showToast('success', message),
    error: (message) => showToast('error', message),
    warning: (message) => showToast('warning', message),
    info: (message) => showToast('info', message),
  };
};
```

---

## ROUTING SETUP

**File:** `src/App.jsx`

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/Student/StudentDashboard';
import ProposalSubmit from './pages/Student/ProposalSubmit';
import ProposalStatus from './pages/Student/ProposalStatus';
import SupervisorDashboard from './pages/Supervisor/SupervisorDashboard';
import CoordinatorDashboard from './pages/Coordinator/CoordinatorDashboard';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/proposal/submit"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ProposalSubmit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/proposal/status"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <ProposalStatus />
            </ProtectedRoute>
          }
        />

        {/* Supervisor Routes */}
        <Route
          path="/supervisor/dashboard"
          element={
            <ProtectedRoute allowedRoles={['supervisor']}>
              <SupervisorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Coordinator Routes */}
        <Route
          path="/coordinator/dashboard"
          element={
            <ProtectedRoute allowedRoles={['coordinator']}>
              <CoordinatorDashboard />
            </ProtectedRoute>
          }
        />

        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

---

## IMPLEMENTATION PRIORITY & TIMELINE

### Week 1: Foundation & Authentication
**Days 1-2: Project Setup**
- [ ] Initialize React project with Vite
- [ ] Install dependencies (Material-UI, Framer Motion, Redux, etc.)
- [ ] Set up folder structure
- [ ] Configure routing
- [ ] Set up Redux store

**Days 3-5: Authentication**
- [ ] Update Login page with real API integration
- [ ] Build Register page
- [ ] Implement JWT token handling
- [ ] Create ProtectedRoute component
- [ ] Test role-based redirects

**Days 6-7: Shared Components**
- [ ] Build Navbar component
- [ ] Build Sidebar component
- [ ] Build Modal component
- [ ] Build Toast notification system
- [ ] Build FileUpload component
- [ ] Build SignaturePad component

---

### Week 2: Student Portal - Core Features
**Days 8-10: Proposal Submission**
- [ ] Build ProposalSubmit page (4-step wizard)
- [ ] Implement auto-save functionality
- [ ] Integrate file upload
- [ ] Test form validation
- [ ] Connect to backend APIs

**Days 11-12: Proposal Status**
- [ ] Build ProposalStatus page
- [ ] Implement status timeline
- [ ] Display plagiarism report
- [ ] Show panel evaluations
- [ ] Add download functionality

**Days 13-14: Student Dashboard**
- [ ] Update existing dashboard with real data
- [ ] Connect to backend APIs
- [ ] Implement progress tracking
- [ ] Add notifications feed
- [ ] Test all widgets

---

### Week 3: Supervisor Portal
**Days 15-16: Supervisor Dashboard**
- [ ] Build SupervisorDashboard page
- [ ] Display assigned students
- [ ] Show pending evaluations
- [ ] Implement statistics cards

**Days 17-18: Evaluation System**
- [ ] Build Evaluation page
- [ ] Implement PDF viewer
- [ ] Create scoring rubric form
- [ ] Add auto-calculation
- [ ] Test submission

**Days 19-21: Student Management**
- [ ] Build MyStudents page
- [ ] Build StudentProgress detail page
- [ ] Build LogbookReview page
- [ ] Implement signature verification

---

### Week 4: Coordinator Portal
**Days 22-23: Coordinator Dashboard**
- [ ] Build CoordinatorDashboard page
- [ ] Implement statistics cards
- [ ] Add charts (pie, line, bar)
- [ ] Connect to backend APIs

**Days 24-25: Proposal Management**
- [ ] Build ProposalManagement page
- [ ] Implement proposals table
- [ ] Add panel assignment modal
- [ ] Test approve/reject workflow

**Days 26-28: Defense Management**
- [ ] Build DefenseManagement page
- [ ] Implement calendar component
- [ ] Add schedule defense modal
- [ ] Implement conflict detection
- [ ] Test drag-and-drop

---

### Week 5: Advanced Features
**Days 29-30: Supervisor Allocation**
- [ ] Build SupervisorAllocation page
- [ ] Implement auto-assignment algorithm UI
- [ ] Add drag-and-drop assignment
- [ ] Show match scores

**Days 31-32: Grade Management**
- [ ] Build GradeManagement page
- [ ] Implement grades table
- [ ] Add auto-calculation
- [ ] Implement finalize grades
- [ ] Add export functionality

**Days 33-35: Additional Student Pages**
- [ ] Build Logbook page
- [ ] Build Defense schedule page
- [ ] Build Documents page
- [ ] Build Progress tracking page
- [ ] Build Profile page

---

### Week 6: Panel Portal & Polish
**Days 36-37: Panel Member Portal**
- [ ] Build PanelDashboard page
- [ ] Build DefenseEvaluation page
- [ ] Test evaluation submission

**Days 38-40: Testing & Bug Fixes**
- [ ] End-to-end testing all workflows
- [ ] Fix bugs and issues
- [ ] Optimize performance
- [ ] Test on different screen sizes

**Days 41-42: Final Polish**
- [ ] UI/UX improvements
- [ ] Add loading states
- [ ] Improve error handling
- [ ] Add success animations
- [ ] Final testing

---

## TESTING STRATEGY

### Unit Testing
- Test individual components in isolation
- Test utility functions
- Test Redux reducers and actions

### Integration Testing
- Test API service functions
- Test form submissions
- Test authentication flow
- Test file uploads

### End-to-End Testing
**Student Flow:**
1. Register → Login → Submit Proposal → Check Status → View Evaluations

**Supervisor Flow:**
1. Login → View Students → Evaluate Proposal → Verify Logbook

**Coordinator Flow:**
1. Login → Assign Panel → Schedule Defense → Finalize Grades

---

## DEPLOYMENT CHECKLIST

### Pre-Deployment
- [ ] Update API base URL for production
- [ ] Remove console.log statements
- [ ] Optimize images and assets
- [ ] Enable production build optimizations
- [ ] Test on multiple browsers
- [ ] Test on mobile devices

### Build & Deploy
- [ ] Run `npm run build`
- [ ] Test production build locally
- [ ] Deploy to hosting service (Vercel/Netlify)
- [ ] Configure environment variables
- [ ] Set up HTTPS
- [ ] Test deployed application

### Post-Deployment
- [ ] Monitor error logs
- [ ] Gather user feedback
- [ ] Fix critical bugs
- [ ] Plan feature enhancements

---

## BEST PRACTICES

### Code Quality
- Use consistent naming conventions
- Write meaningful comments
- Keep components small and focused
- Avoid prop drilling (use Context/Redux)
- Handle loading and error states

### Performance
- Lazy load routes
- Optimize images
- Memoize expensive calculations
- Use React.memo for pure components
- Debounce search inputs

### Security
- Never store sensitive data in localStorage
- Validate all user inputs
- Sanitize data before rendering
- Use HTTPS in production
- Implement CSRF protection

### Accessibility
- Use semantic HTML
- Add ARIA labels
- Ensure keyboard navigation
- Maintain color contrast ratios
- Test with screen readers

---

## TROUBLESHOOTING GUIDE

### Common Issues

**Issue: CORS errors**
- Solution: Configure backend CORS settings to allow frontend origin

**Issue: JWT token expired**
- Solution: Implement token refresh mechanism or redirect to login

**Issue: File upload fails**
- Solution: Check file size limits and accepted file types

**Issue: Charts not rendering**
- Solution: Ensure Chart.js is properly installed and data format is correct

**Issue: Mobile layout broken**
- Solution: Test responsive breakpoints and adjust CSS media queries

---

## CONCLUSION

This guide provides a complete roadmap for building the FYP Management System frontend. Follow the phase-wise approach, maintain the existing blue/white color scheme, and ensure all backend APIs are properly integrated.

**Key Success Factors:**
1. ✅ Maintain consistent design language
2. ✅ Implement proper error handling
3. ✅ Test thoroughly before deployment
4. ✅ Optimize for performance
5. ✅ Ensure mobile responsiveness

**Total Implementation Time:** 6 weeks (42 days)

**Final Deliverable:** A fully functional, production-ready FYP Management System that covers all 9 phases of the backend and provides complete user workflows for Students, Supervisors, Coordinators, and Panel Members.

---

**Document Version:** 1.0  
**Last Updated:** December 7, 2025  
**Status:** Ready for Implementation 🚀

