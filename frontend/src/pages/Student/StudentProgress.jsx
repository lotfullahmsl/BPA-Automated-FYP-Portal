import {
  AccessTime,
  Add,
  Assignment,
  BarChart,
  Book,
  CheckCircle,
  CloudUpload,
  Dashboard,
  Description,
  Event,
  Flag,
  Logout,
  Menu,
  Notifications,
  PersonOutline,
  Schedule,
  Settings,
  Star,
  TrendingUp,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './StudentDashboard.css';
import './StudentProgress.css';

const StudentProgress = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Mock data - will be replaced with API call
  // All fields from Milestone and ProgressReport models
  const [milestones] = useState([
    {
      milestone_id: 1,
      group_id: 1,
      title: 'Requirements Analysis',
      description: 'Complete system requirements documentation',
      deadline: '2024-12-15T23:59:59',
      status: 'completed',
      created_by: 1,
      created_at: '2024-11-01T10:00:00',
      completed_at: '2024-12-10T15:30:00',
      approved_by: 1,
      approved_at: '2024-12-11T09:00:00',
      deliverables: 'Requirements document, Use case diagrams',
      submission_notes: 'All requirements documented and reviewed',
      supervisor_feedback: 'Excellent work! Very comprehensive requirements.'
    },
    {
      milestone_id: 2,
      group_id: 1,
      title: 'System Design',
      description: 'Create system architecture and design documents',
      deadline: '2024-12-25T23:59:59',
      status: 'in_progress',
      created_by: 1,
      created_at: '2024-12-01T10:00:00',
      completed_at: null,
      approved_by: null,
      approved_at: null,
      deliverables: 'Architecture diagrams, Database schema, UI mockups',
      submission_notes: null,
      supervisor_feedback: null
    },
    {
      milestone_id: 3,
      group_id: 1,
      title: 'Implementation Phase 1',
      description: 'Implement core functionality',
      deadline: '2025-01-15T23:59:59',
      status: 'pending',
      created_by: 1,
      created_at: '2024-12-01T10:00:00',
      completed_at: null,
      approved_by: null,
      approved_at: null,
      deliverables: 'Working prototype with core features',
      submission_notes: null,
      supervisor_feedback: null
    },
    {
      milestone_id: 4,
      group_id: 1,
      title: 'Testing & Documentation',
      description: 'Complete testing and documentation',
      deadline: '2025-01-30T23:59:59',
      status: 'pending',
      created_by: 1,
      created_at: '2024-12-01T10:00:00',
      completed_at: null,
      approved_by: null,
      approved_at: null,
      deliverables: 'Test reports, User manual, Technical documentation',
      submission_notes: null,
      supervisor_feedback: null
    }
  ]);

  const [progressReports] = useState([
    {
      report_id: 1,
      group_id: 1,
      submitted_by: 1,
      submission_date: '2024-12-08T14:00:00',
      report_period_start: '2024-12-01',
      report_period_end: '2024-12-07',
      work_completed: 'Completed requirements gathering. Conducted stakeholder interviews. Finalized use case diagrams.',
      challenges_faced: 'Some stakeholders were unavailable for interviews. Had to reschedule meetings.',
      next_steps: 'Start system design phase. Create architecture diagrams. Design database schema.',
      hours_spent: 25.5,
      supervisor_feedback: 'Good progress! Make sure to document all requirements properly.',
      supervisor_rating: 4,
      feedback_date: '2024-12-09T10:00:00',
      reviewed_by: 1,
      submitted_by_name: 'Ahmed Khan'
    },
    {
      report_id: 2,
      group_id: 1,
      submitted_by: 1,
      submission_date: '2024-12-15T16:00:00',
      report_period_start: '2024-12-08',
      report_period_end: '2024-12-14',
      work_completed: 'Created system architecture diagrams. Designed database schema. Started UI mockups.',
      challenges_faced: 'Difficulty choosing between different architecture patterns.',
      next_steps: 'Complete UI mockups. Get supervisor approval on design. Start implementation.',
      hours_spent: 30.0,
      supervisor_feedback: 'Excellent architecture design. The database schema looks solid.',
      supervisor_rating: 5,
      feedback_date: '2024-12-16T09:30:00',
      reviewed_by: 1,
      submitted_by_name: 'Ahmed Khan'
    },
    {
      report_id: 3,
      group_id: 1,
      submitted_by: 1,
      submission_date: '2024-12-22T15:00:00',
      report_period_start: '2024-12-15',
      report_period_end: '2024-12-21',
      work_completed: 'Completed UI mockups. Set up development environment. Started backend implementation.',
      challenges_faced: 'Learning curve with new framework.',
      next_steps: 'Continue backend development. Implement authentication module.',
      hours_spent: 28.0,
      supervisor_feedback: null,
      supervisor_rating: null,
      feedback_date: null,
      reviewed_by: null,
      submitted_by_name: 'Ahmed Khan'
    }
  ]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#6B7280',
      in_progress: '#3B82F6',
      completed: '#10B981',
      overdue: '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') return <CheckCircle />;
    if (status === 'overdue') return <Warning />;
    return <Flag />;
  };

  const completedMilestones = milestones.filter(m => m.status === 'completed').length;
  const totalMilestones = milestones.length;
  const progressPercentage = (completedMilestones / totalMilestones * 100).toFixed(1);
  const totalHours = progressReports.reduce((sum, r) => sum + (r.hours_spent || 0), 0);
  const averageRating = progressReports.filter(r => r.supervisor_rating).length > 0
    ? (progressReports.reduce((sum, r) => sum + (r.supervisor_rating || 0), 0) / progressReports.filter(r => r.supervisor_rating).length).toFixed(1)
    : 'N/A';

  return (
    <div className="proposal-status-page">
      {/* Header - Same as Dashboard */}
      <header className="dashboard-header">
        <div className="header-left">
          <motion.button
            className="sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Menu />
          </motion.button>
          <div className="header-branding">
            <img src={universityLogo} alt="Bahria University" className="header-logo" />
            <span className="university-name">Bahria University</span>
          </div>
        </div>

        <div className="header-center">
          <h1>Final Year Project</h1>
        </div>

        <div className="header-right">
          <div className="time-display">
            <AccessTime className="time-icon" />
            <span>{currentTime}</span>
          </div>

          <motion.button className="notification-btn" whileHover={{ scale: 1.05 }}>
            <Notifications />
            <span className="notification-badge">3</span>
          </motion.button>

          <div className="account-section">
            <motion.button
              className="account-btn"
              onClick={() => setShowAccountDropdown(!showAccountDropdown)}
              whileHover={{ scale: 1.05 }}
              title="Account Menu"
            >
              <PersonOutline />
            </motion.button>

            {showAccountDropdown && (
              <motion.div
                className="account-dropdown"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <button onClick={() => navigate('/student/profile')}>
                  <PersonOutline /> Profile
                </button>
                <button onClick={() => navigate('/student/settings')}>
                  <Settings /> Settings
                </button>
                <button onClick={handleLogout} className="logout-btn">
                  <Logout /> Logout
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </header>

      {/* Sidebar - Same as Dashboard */}
      <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-profile">
          <div className="profile-avatar">
            <PersonOutline />
          </div>
          <div className="profile-info">
            <h3>{user?.first_name} {user?.last_name}</h3>
            <p>{user?.email}</p>
            <span className="profile-role">Student</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className="nav-item" onClick={() => navigate('/student/dashboard')}>
            <Dashboard /> <span>Dashboard</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/proposal/submit')}>
            <CloudUpload /> <span>Submit Proposal</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/proposal/status')}>
            <Description /> <span>Proposal Status</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/logbook')}>
            <Book /> <span>Logbook</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/defense')}>
            <Event /> <span>Defense</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/documents')}>
            <Description /> <span>Documents</span>
          </button>
          <button className="nav-item active" onClick={() => navigate('/student/progress')}>
            <BarChart /> <span>Progress</span>
          </button>
        </nav>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="status-main">
        <div className="page-header">
          <h2>Project Progress</h2>
          <p>Track milestones and progress reports</p>
        </div>

        {/* Stats Cards */}
        <div className="progress-stats">
          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
              <TrendingUp />
            </div>
            <div className="stat-content">
              <h3>Overall Progress</h3>
              <div className="stat-value">{progressPercentage}%</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <Assignment />
            </div>
            <div className="stat-content">
              <h3>Milestones</h3>
              <div className="stat-value">{completedMilestones}/{totalMilestones}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <Schedule />
            </div>
            <div className="stat-content">
              <h3>Total Hours</h3>
              <div className="stat-value">{totalHours.toFixed(1)}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
              <Star />
            </div>
            <div className="stat-content">
              <h3>Avg Rating</h3>
              <div className="stat-value">{averageRating}</div>
            </div>
          </motion.div>
        </div>

        {/* Progress Bar */}
        <motion.div
          className="progress-overview-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3><BarChart /> Project Completion</h3>
          <div className="progress-bar-container">
            <motion.div
              className="progress-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            >
              <span className="progress-bar-label">{progressPercentage}%</span>
            </motion.div>
          </div>
          <div className="progress-bar-info">
            <span>{completedMilestones} of {totalMilestones} milestones completed</span>
          </div>
        </motion.div>

        {/* Milestones Section */}
        <motion.div
          className="milestones-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="section-header">
            <h3><Assignment /> Milestones Timeline</h3>
            <button className="btn-add-milestone" onClick={() => alert('Add milestone')}>
              <Add /> Add Milestone
            </button>
          </div>

          <div className="milestones-timeline">
            {milestones.map((milestone, index) => (
              <motion.div
                key={milestone.milestone_id}
                className={`milestone-card ${milestone.status}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
              >
                <div className="milestone-marker" style={{ background: getStatusColor(milestone.status) }}>
                  {getStatusIcon(milestone.status)}
                </div>
                <div className="milestone-content">
                  <div className="milestone-header">
                    <h4>{milestone.title}</h4>
                    <span className="milestone-status" style={{ background: getStatusColor(milestone.status) }}>
                      {milestone.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="milestone-description">{milestone.description}</p>
                  <div className="milestone-meta">
                    <div className="meta-item">
                      <Schedule />
                      <span>Deadline: {new Date(milestone.deadline).toLocaleDateString()}</span>
                    </div>
                    {milestone.completed_at && (
                      <div className="meta-item">
                        <CheckCircle />
                        <span>Completed: {new Date(milestone.completed_at).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  {milestone.deliverables && (
                    <div className="milestone-deliverables">
                      <strong>Deliverables:</strong>
                      <p>{milestone.deliverables}</p>
                    </div>
                  )}
                  {milestone.supervisor_feedback && (
                    <div className="milestone-feedback">
                      <strong>Supervisor Feedback:</strong>
                      <p>{milestone.supervisor_feedback}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Progress Reports Section */}
        <motion.div
          className="reports-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <div className="section-header">
            <h3><Description /> Progress Reports</h3>
            <button className="btn-add-report" onClick={() => alert('Submit report')}>
              <Add /> Submit Report
            </button>
          </div>

          <div className="reports-grid">
            {progressReports.map((report, index) => (
              <motion.div
                key={report.report_id}
                className="report-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
              >
                <div className="report-header">
                  <div className="report-period">
                    <span className="period-label">Report Period</span>
                    <span className="period-dates">
                      {new Date(report.report_period_start).toLocaleDateString()} - {new Date(report.report_period_end).toLocaleDateString()}
                    </span>
                  </div>
                  {report.supervisor_rating && (
                    <div className="report-rating">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          style={{
                            color: i < report.supervisor_rating ? '#F59E0B' : '#E5E7EB',
                            fontSize: '20px'
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="report-section">
                  <h5>Work Completed</h5>
                  <p>{report.work_completed}</p>
                </div>

                {report.challenges_faced && (
                  <div className="report-section">
                    <h5>Challenges Faced</h5>
                    <p>{report.challenges_faced}</p>
                  </div>
                )}

                {report.next_steps && (
                  <div className="report-section">
                    <h5>Next Steps</h5>
                    <p>{report.next_steps}</p>
                  </div>
                )}

                <div className="report-meta">
                  <div className="meta-item">
                    <Schedule />
                    <span>{report.hours_spent} hours</span>
                  </div>
                  <div className="meta-item">
                    <PersonOutline />
                    <span>{report.submitted_by_name}</span>
                  </div>
                </div>

                {report.supervisor_feedback && (
                  <div className="report-feedback">
                    <strong>Supervisor Feedback:</strong>
                    <p>{report.supervisor_feedback}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Floating Action Button */}
        <motion.button
          className="fab-add"
          onClick={() => alert('Quick add')}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          title="Quick Actions"
        >
          <Add />
        </motion.button>
      </main>
    </div>
  );
};

export default StudentProgress;
