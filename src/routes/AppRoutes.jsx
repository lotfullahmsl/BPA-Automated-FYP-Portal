import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import StudentDashboard from '../pages/student/StudentDashboard.jsx'; // Updated import for new folder structure
import ProposalSubmit from '../pages/student/ProposalSubmit.jsx'; // Added import for Proposal Submission page

// Placeholder dashboard components
const SupervisorDashboard = () => (
  <div>
    <h1>Supervisor Dashboard</h1>
    <p>Manage your supervisions here. Review student submissions, provide feedback, schedule meetings, and monitor project milestones for your assigned students.</p>
  </div>
);

const CoordinatorDashboard = () => (
  <div>
    <h1>Coordinator Dashboard</h1>
    <p>Coordinate projects and teams. Assign supervisors, allocate resources, oversee timelines, and ensure smooth project execution across the department.</p>
  </div>
);

const PanelDashboard = () => (
  <div>
    <h1>Panel Dashboard</h1>
    <p>Review and evaluate submissions. Access project reports, score presentations, provide panel feedback, and contribute to final assessments.</p>
  </div>
);

const FacultyDashboard = () => (
  <div>
    <h1>Faculty Dashboard</h1>
    <p>Faculty overview and tools. View department-wide projects, participate as supervisor or panel member, access analytics, and stay updated on university initiatives.</p>
  </div>
);

const AppRoutes = () => {
  // Enhanced auth check (token presence)
  const isAuthenticated = () => !!localStorage.getItem('token');

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Protected Routes */}
      <Route 
        path="/student/dashboard" 
        element={
          isAuthenticated() ? <StudentDashboard /> : <Navigate to="/login" replace />
        } 
      />
      <Route 
        path="/student/proposal/submit" 
        element={
          isAuthenticated() ? <ProposalSubmit /> : <Navigate to="/login" replace />
        } 
      />
      <Route 
        path="/supervisor/dashboard" 
        element={
          isAuthenticated() ? <SupervisorDashboard /> : <Navigate to="/login" replace />
        } 
      />
      <Route 
        path="/coordinator/dashboard" 
        element={
          isAuthenticated() ? <CoordinatorDashboard /> : <Navigate to="/login" replace />
        } 
      />
      <Route 
        path="/panel/dashboard" 
        element={
          isAuthenticated() ? <PanelDashboard /> : <Navigate to="/login" replace />
        } 
      />
      <Route 
        path="/faculty/dashboard" 
        element={
          isAuthenticated() ? <FacultyDashboard /> : <Navigate to="/login" replace />
        } 
      />
      
      {/* Default Redirect */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      
      {/* 404 */}
      <Route path="*" element={<div><h1>404 - Page Not Found</h1><p>Sorry, this page doesn't exist.</p></div>} />
    </Routes>
  );
};

export default AppRoutes;