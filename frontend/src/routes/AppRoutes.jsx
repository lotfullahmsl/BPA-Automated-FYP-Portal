// src/routes/AppRoutes.jsx
/**
 * AppRoutes.jsx
 * Purpose: Defines all routes for the project, including public, protected, and dashboard routes
 * Author: Muhammad Hamza
 */

import { Navigate, Route, Routes } from 'react-router-dom';

// Student Pages
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import DocumentsPage from '../pages/Student/DocumentsPage.jsx'; // NEW PAGE
import LogbookPage from '../pages/Student/LogbookPage.jsx';
import ProposalStatus from '../pages/Student/ProposalStatus.jsx';
import ProposalSubmit from '../pages/Student/ProposalSubmit.jsx';
import StudentDashboard from '../pages/Student/StudentDashboard.jsx';
import StudentDefense from '../pages/Student/StudentDefense.jsx';
import StudentProfile from '../pages/Student/StudentProfile.jsx'; // NEW: Profile Management Page
import StudentProgress from '../pages/Student/StudentProgress.jsx'; // NEW: Progress Tracking Page

// Supervisor Pages
import Evaluation from '../pages/Supervisor/Evaluation.jsx';
import EvaluationsList from '../pages/Supervisor/EvaluationsList.jsx';
import LogbookReview from '../pages/Supervisor/LogbookReview.jsx';
import Meetings from '../pages/Supervisor/Meetings.jsx';
import SupervisorStudentProgress from '../pages/Supervisor/StudentProgress.jsx';
import SupervisorDashboard from '../pages/Supervisor/SupervisorDashboard.jsx';
import SupervisorStudents from '../pages/Supervisor/SupervisorStudents.jsx';

// Coordinator Pages
import CoordinatorDashboard from '../pages/Coordinator/CoordinatorDashboard.jsx';
import DefenseManagement from '../pages/Coordinator/DefenseManagement.jsx';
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
          <ProtectedRoute>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/proposal/submit"
        element={<ProtectedRoute><ProposalSubmit /></ProtectedRoute>}
      />
      <Route
        path="/student/proposal/status"
        element={<ProtectedRoute><ProposalStatus /></ProtectedRoute>}
      />
      <Route
        path="/student/defense"
        element={<ProtectedRoute><StudentDefense /></ProtectedRoute>}
      />
      <Route
        path="/student/logbook"
        element={<ProtectedRoute><LogbookPage /></ProtectedRoute>}
      />
      <Route
        path="/student/documents"
        element={<ProtectedRoute><DocumentsPage /></ProtectedRoute>}
      />
      <Route
        path="/student/progress"
        element={<ProtectedRoute><StudentProgress /></ProtectedRoute>}
      />
      <Route
        path="/student/profile"
        element={<ProtectedRoute><StudentProfile /></ProtectedRoute>}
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