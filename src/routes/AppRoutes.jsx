// src/routes/AppRoutes.jsx
/**
 * AppRoutes.jsx
 * Purpose: Defines all routes for the project, including public, protected, and dashboard routes
 * Author: Muhammad Hamza
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Student Pages
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import StudentDashboard from '../pages/Student/StudentDashboard.jsx';
import ProposalSubmit from '../pages/Student/ProposalSubmit.jsx';
import ProposalStatus from '../pages/Student/ProposalStatus.jsx';
import StudentDefense from '../pages/Student/StudentDefense.jsx';
import LogbookPage from '../pages/Student/LogbookPage.jsx';
import DocumentsPage from '../pages/Student/DocumentsPage.jsx'; // NEW PAGE
import StudentProgress from '../pages/Student/StudentProgress.jsx'; // NEW: Progress Tracking Page
import StudentProfile from '../pages/Student/StudentProfile.jsx'; // NEW: Profile Management Page

// Supervisor Pages
import SupervisorDashboard from '../pages/Supervisor/SupervisorDashboard.jsx'; // NEW: Actual Supervisor Dashboard Import
import SupervisorStudents from '../pages/Supervisor/SupervisorStudents.jsx'; // NEW: My Students Page
import SupervisorStudentProgress from '../pages/Supervisor/StudentProgress.jsx'; // NEW: Individual Student Progress Page

// Placeholder dashboards
const CoordinatorDashboard = () => (
  <div>
    <h1>Coordinator Dashboard</h1>
    <p>Coordinate projects and teams: assign supervisors, allocate resources, and oversee timelines.</p>
  </div>
);

const PanelDashboard = () => (
  <div>
    <h1>Panel Dashboard</h1>
    <p>Review submissions, score presentations, provide panel feedback, and contribute to final assessments.</p>
  </div>
);

const FacultyDashboard = () => (
  <div>
    <h1>Faculty Dashboard</h1>
    <p>Faculty overview: view department-wide projects, participate in supervision/panel, and access analytics.</p>
  </div>
);

const AppRoutes = () => {
  // Auth check function
  const isAuthenticated = () => !!localStorage.getItem('token');

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Routes */}
      <Route
        path="/student/dashboard"
        element={isAuthenticated() ? <StudentDashboard /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/proposal/submit"
        element={isAuthenticated() ? <ProposalSubmit /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/proposal/status"
        element={isAuthenticated() ? <ProposalStatus /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/defense"
        element={isAuthenticated() ? <StudentDefense /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/logbook"
        element={isAuthenticated() ? <LogbookPage /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/documents" // NEW ROUTE
        element={isAuthenticated() ? <DocumentsPage /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/progress" // NEW: Progress Tracking Route
        element={isAuthenticated() ? <StudentProgress /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/student/profile" // NEW: Profile Management Route
        element={isAuthenticated() ? <StudentProfile /> : <Navigate to="/login" replace />}
      />

      {/* Supervisor Routes */}
      <Route
        path="/supervisor/dashboard"
        element={isAuthenticated() ? <SupervisorDashboard /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/supervisor/students"
        element={isAuthenticated() ? <SupervisorStudents /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/supervisor/student/:id" // NEW: Individual Student Progress Route
        element={isAuthenticated() ? <SupervisorStudentProgress /> : <Navigate to="/login" replace />}
      />

      {/* Coordinator Routes */}
      <Route
        path="/coordinator/dashboard"
        element={isAuthenticated() ? <CoordinatorDashboard /> : <Navigate to="/login" replace />}
      />

      {/* Panel Routes */}
      <Route
        path="/panel/dashboard"
        element={isAuthenticated() ? <PanelDashboard /> : <Navigate to="/login" replace />}
      />

      {/* Faculty Routes */}
      <Route
        path="/faculty/dashboard"
        element={isAuthenticated() ? <FacultyDashboard /> : <Navigate to="/login" replace />}
      />

      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 404 - Page Not Found */}
      <Route
        path="*"
        element={
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <h1>404 - Page Not Found</h1>
            <p>Sorry, this page doesn't exist.</p>
          </div>
        }
      />
    </Routes>
  );
};

export default AppRoutes;