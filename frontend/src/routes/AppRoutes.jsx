// src/routes/AppRoutes.jsx
/**
 * AppRoutes.jsx
 * Purpose: Defines all routes for the project, including public, protected, and dashboard routes
 * Author: Muhammad Hamza
 */

import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

// Student Pages
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import DocumentsPage from '../pages/Student/DocumentsPage.jsx';
import LogbookPage from '../pages/Student/LogbookPage.jsx';
import MyGrade from '../pages/Student/MyGrade.jsx';
import PartnerMatching from '../pages/Student/PartnerMatching.jsx';
import ProposalStatus from '../pages/Student/ProposalStatus.jsx';
import ProposalSubmit from '../pages/Student/ProposalSubmit.jsx';
import StudentDashboard from '../pages/Student/StudentDashboard.jsx';
import StudentDefense from '../pages/Student/StudentDefense.jsx';
import StudentProfile from '../pages/Student/StudentProfile.jsx';
import StudentProgress from '../pages/Student/StudentProgress.jsx';

// Supervisor Pages
import DefenseEvaluations from '../pages/Supervisor/DefenseEvaluations.jsx';
import Evaluation from '../pages/Supervisor/Evaluation.jsx';
import EvaluationsList from '../pages/Supervisor/EvaluationsList.jsx';
import LogbookReview from '../pages/Supervisor/LogbookReview.jsx';
import Meetings from '../pages/Supervisor/Meetings.jsx';
import SupervisorStudentProgress from '../pages/Supervisor/StudentProgress.jsx';
import SupervisorDashboard from '../pages/Supervisor/SupervisorDashboard.jsx';
import SupervisorDocuments from '../pages/Supervisor/SupervisorDocuments.jsx';
import SupervisorProgress from '../pages/Supervisor/SupervisorProgress.jsx';
import SupervisorStudents from '../pages/Supervisor/SupervisorStudents.jsx';

// Coordinator Pages
import CoordinatorDashboard from '../pages/Coordinator/CoordinatorDashboard.jsx';
import CoordinatorDocuments from '../pages/Coordinator/CoordinatorDocuments.jsx';
import DefenseManagement from '../pages/Coordinator/DefenseManagement.jsx';
import DocumentViewer from '../pages/Coordinator/DocumentViewer.jsx';
import GradeManagement from '../pages/Coordinator/GradeManagement.jsx';
import ProposalManagement from '../pages/Coordinator/ProposalManagement.jsx';
import SupervisorAllocation from '../pages/Coordinator/SupervisorAllocation.jsx';

// Panel Pages
import AssignedDefenses from '../pages/Panel/AssignedDefenses.jsx';
import DefenseEvaluation from '../pages/Panel/DefenseEvaluation.jsx';
import EvaluationsListPanel from '../pages/Panel/EvaluationsList.jsx';
import PanelDashboard from '../pages/Panel/PanelDashboard.jsx';
import ProposalReview from '../pages/Panel/ProposalReview.jsx';

// Placeholder dashboards

const FacultyDashboard = () => (
  <div>
    <h1>Faculty Dashboard</h1>
    <p>Faculty overview: view department-wide projects, participate in supervision/panel, and access analytics.</p>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  console.log('ProtectedRoute check - Token exists:', !!token);

  if (!token) {
    console.log('No token found, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Student Route with Group and Supervisor Check
const StudentProtectedRoute = ({ children }) => {
  const [isChecking, setIsChecking] = useState(true);
  const [canAccessDashboard, setCanAccessDashboard] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const checkAccessStatus = async () => {
      if (!token) {
        setIsChecking(false);
        return;
      }

      const user = JSON.parse(localStorage.getItem('user') || '{}');

      // Only check for students
      if (user.role !== 'student') {
        setCanAccessDashboard(true);
        setIsChecking(false);
        return;
      }

      try {
        // Check group and supervisor status from backend
        const response = await fetch('http://localhost:5000/api/partners/group/status', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();

        if (data.success) {
          // Can access dashboard only if BOTH group AND supervisor exist
          setCanAccessDashboard(data.can_access_dashboard);

          // Update localStorage with fresh user data if available
          if (data.group && data.group.group_id) {
            const updatedUser = { ...user, group_id: data.group.group_id };
            localStorage.setItem('user', JSON.stringify(updatedUser));
          }
        } else {
          // Fallback: check if user has group_id (old logic)
          setCanAccessDashboard(!!user.group_id);
        }
      } catch (err) {
        console.error('Error checking access status:', err);
        // Fallback: check if user has group_id
        setCanAccessDashboard(!!user.group_id);
      } finally {
        setIsChecking(false);
      }
    };

    checkAccessStatus();
  }, [token]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isChecking) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #1E3A8A, #3B82F6)',
        color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(255,255,255,0.2)',
            borderTopColor: 'white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }}></div>
          <p>Checking your access...</p>
        </div>
      </div>
    );
  }

  // Block dashboard access if student doesn't have both group AND supervisor
  if (!canAccessDashboard) {
    return <PartnerMatching />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Routes */}
      <Route
        path="/student/dashboard"
        element={
          <StudentProtectedRoute>
            <StudentDashboard />
          </StudentProtectedRoute>
        }
      />
      <Route
        path="/student/proposal/submit"
        element={<StudentProtectedRoute><ProposalSubmit /></StudentProtectedRoute>}
      />
      <Route
        path="/student/proposal/status"
        element={<StudentProtectedRoute><ProposalStatus /></StudentProtectedRoute>}
      />
      <Route
        path="/student/defense"
        element={<StudentProtectedRoute><StudentDefense /></StudentProtectedRoute>}
      />
      <Route
        path="/student/logbook"
        element={<StudentProtectedRoute><LogbookPage /></StudentProtectedRoute>}
      />
      <Route
        path="/student/documents"
        element={<StudentProtectedRoute><DocumentsPage /></StudentProtectedRoute>}
      />
      <Route
        path="/student/progress"
        element={<StudentProtectedRoute><StudentProgress /></StudentProtectedRoute>}
      />
      <Route
        path="/student/profile"
        element={<StudentProtectedRoute><StudentProfile /></StudentProtectedRoute>}
      />
      <Route
        path="/student/my-grade"
        element={<StudentProtectedRoute><MyGrade /></StudentProtectedRoute>}
      />

      {/* Supervisor Routes */}
      <Route
        path="/supervisor/dashboard"
        element={<ProtectedRoute><SupervisorDashboard /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/students"
        element={<ProtectedRoute><SupervisorStudents /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/logbook"
        element={<ProtectedRoute><LogbookReview /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/progress"
        element={<ProtectedRoute><SupervisorProgress /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/evaluate"
        element={<ProtectedRoute><EvaluationsList /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/evaluate/:proposalId"
        element={<ProtectedRoute><Evaluation /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/meetings"
        element={<ProtectedRoute><Meetings /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/student/:id"
        element={<ProtectedRoute><SupervisorStudentProgress /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/documents"
        element={<ProtectedRoute><SupervisorDocuments /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/logbook-review"
        element={<ProtectedRoute><LogbookReview /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/defense-evaluations"
        element={<ProtectedRoute><DefenseEvaluations /></ProtectedRoute>}
      />
      <Route
        path="/supervisor/evaluate-defense/:defenseId"
        element={<ProtectedRoute><DefenseEvaluation /></ProtectedRoute>}
      />

      {/* Coordinator Routes */}
      <Route
        path="/coordinator/dashboard"
        element={<ProtectedRoute><CoordinatorDashboard /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/proposals"
        element={<ProtectedRoute><ProposalManagement /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/defenses"
        element={<ProtectedRoute><DefenseManagement /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/allocation"
        element={<ProtectedRoute><SupervisorAllocation /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/grades"
        element={<ProtectedRoute><GradeManagement /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/documents"
        element={<ProtectedRoute><CoordinatorDocuments /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/supervisor-allocation"
        element={<ProtectedRoute><SupervisorAllocation /></ProtectedRoute>}
      />
      <Route
        path="/coordinator/document/:documentId"
        element={<ProtectedRoute><DocumentViewer /></ProtectedRoute>}
      />

      {/* Panel Routes */}
      <Route
        path="/panel/dashboard"
        element={<ProtectedRoute><PanelDashboard /></ProtectedRoute>}
      />
      <Route
        path="/panel/defenses"
        element={<ProtectedRoute><AssignedDefenses /></ProtectedRoute>}
      />
      <Route
        path="/panel/evaluations"
        element={<ProtectedRoute><EvaluationsListPanel /></ProtectedRoute>}
      />
      <Route
        path="/panel/evaluations/:defenseId"
        element={<ProtectedRoute><DefenseEvaluation /></ProtectedRoute>}
      />
      <Route
        path="/panel/proposals"
        element={<ProtectedRoute><ProposalReview /></ProtectedRoute>}
      />

      {/* Faculty Routes */}
      <Route
        path="/faculty/dashboard"
        element={<ProtectedRoute><FacultyDashboard /></ProtectedRoute>}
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