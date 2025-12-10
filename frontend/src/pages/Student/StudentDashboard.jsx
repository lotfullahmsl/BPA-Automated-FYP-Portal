import {
  AccessTime,
  Assessment,
  Assignment,
  BarChart,
  Book,
  CheckCircle,
  CloudUpload,
  Dashboard,
  Description,
  Event,
  Group,
  Logout,
  Menu,
  Notifications,
  PersonOutline,
  Schedule,
  Settings,
  SupervisorAccount,
  TrendingUp,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import dashboardService from '../../services/dashboardService';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    // Load user from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // Fetch dashboard data
    fetchDashboardData();

    // Update time
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardService.getStudentDashboard();

      if (response && response.success) {
        const data = response.dashboard;

        // Format next meeting - handle null case
        const nextMeeting = data.upcoming_meetings && data.upcoming_meetings.length > 0 ? {
          date: new Date(data.upcoming_meetings[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          time: data.upcoming_meetings[0].time,
          venue: data.upcoming_meetings[0].location || 'TBD'
        } : {
          date: 'No upcoming meetings',
          time: '',
          venue: ''
        };

        // Format defense date
        const defenseDate = data.next_defense ?
          new Date(data.next_defense.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) :
          'Not scheduled';

        // Format recent activities - handle empty array
        const recentActivities = data.recent_activities && data.recent_activities.length > 0
          ? data.recent_activities.map(activity => ({
            message: activity.message,
            time: new Date(activity.date).toLocaleDateString(),
            type: activity.status === 'approved' ? 'success' : activity.type === 'meeting' ? 'info' : 'warning'
          }))
          : [];

        setDashboardData({
          fypRegistered: true,
          groupId: data.student.group_id,
          proposalStatus: data.proposal?.status || 'not_submitted',
          proposalTitle: data.proposal?.title || 'No proposal submitted',
          plagiarismScore: data.proposal?.plagiarism_score || 0,
          overallProgress: data.stats.milestone_progress,
          defenseDate: defenseDate,
          nextMeeting: nextMeeting,
          supervisor: data.supervisor ? {
            name: data.supervisor.name,
            email: data.supervisor.email,
            office: data.supervisor.department || 'N/A'
          } : {
            name: 'Not assigned',
            email: '',
            office: ''
          },
          groupMembers: data.group.members.map(m => m.name),
          todayTasks: [],
          upcomingDeadlines: [],
          recentActivities: recentActivities,
          stats: {
            totalMeetings: data.stats.total_meetings,
            completedMilestones: data.stats.completed_milestones,
            totalMilestones: data.stats.total_milestones,
            githubCommits: 0,
            logbookEntries: data.stats.logbook_entries,
            studyHoursThisWeek: 0,
            studyHoursTarget: 20
          },
          weeklyStudyHours: []
        });
      } else {
        console.error('Dashboard fetch failed:', response?.error);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      alert(`Network Error: ${error.response?.data?.error || error.message}`);
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'var(--error-red)';
      case 'medium': return 'var(--warning-yellow)';
      case 'low': return 'var(--success-green)';
      default: return 'var(--gray-medium)';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'var(--success-green)';
      case 'pending': return 'var(--warning-yellow)';
      case 'rejected': return 'var(--error-red)';
      default: return 'var(--gray-medium)';
    }
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      {/* Header */}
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

          <NotificationBell />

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

      {/* Sidebar */}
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
          <button className="nav-item active" onClick={() => navigate('/student/dashboard')}>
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
          <button className="nav-item" onClick={() => navigate('/student/progress')}>
            <BarChart /> <span>Progress</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/my-grade')}>
            <Assessment /> <span>My Grade</span>
          </button>
        </nav>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="dashboard-welcome">
          <h2>Welcome back, {user?.first_name}!</h2>
          <p>Here's your FYP progress overview</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
              <Description />
            </div>
            <div className="stat-content">
              <h3>Proposal Status</h3>
              <p className="stat-value" style={{ color: getStatusColor(dashboardData?.proposalStatus) }}>
                {dashboardData?.proposalStatus?.toUpperCase()}
              </p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <TrendingUp />
            </div>
            <div className="stat-content">
              <h3>Overall Progress</h3>
              <p className="stat-value">{dashboardData?.overallProgress}%</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <Event />
            </div>
            <div className="stat-content">
              <h3>Defense Date</h3>
              <p className="stat-value">{dashboardData?.defenseDate}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
              <Assignment />
            </div>
            <div className="stat-content">
              <h3>Milestones</h3>
              <p className="stat-value">{dashboardData?.stats.completedMilestones}/{dashboardData?.stats.totalMilestones}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #EC4899, #F472B6)' }}>
              <Book />
            </div>
            <div className="stat-content">
              <h3>Logbook Entries</h3>
              <p className="stat-value">{dashboardData?.stats.logbookEntries}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #14B8A6, #5EEAD4)' }}>
              <SupervisorAccount />
            </div>
            <div className="stat-content">
              <h3>Total Meetings</h3>
              <p className="stat-value">{dashboardData?.stats.totalMeetings}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #6366F1, #818CF8)' }}>
              <TrendingUp />
            </div>
            <div className="stat-content">
              <h3>GitHub Commits</h3>
              <p className="stat-value">{dashboardData?.stats.githubCommits}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="stat-icon" style={{
              background: dashboardData?.plagiarismScore <= 15
                ? 'linear-gradient(135deg, #10B981, #34D399)'
                : dashboardData?.plagiarismScore <= 25
                  ? 'linear-gradient(135deg, #F59E0B, #FBBF24)'
                  : 'linear-gradient(135deg, #EF4444, #F87171)'
            }}>
              <CheckCircle />
            </div>
            <div className="stat-content">
              <h3>Plagiarism Score</h3>
              <p className="stat-value" style={{
                color: dashboardData?.plagiarismScore <= 15 ? 'var(--success-green)' :
                  dashboardData?.plagiarismScore <= 25 ? 'var(--warning-yellow)' : 'var(--error-red)'
              }}>
                {dashboardData?.plagiarismScore}%
              </p>
            </div>
          </motion.div>

        </div>

        {/* Main Grid */}
        <div className="dashboard-grid">
          {/* Progress Chart */}
          <motion.div
            className="dashboard-card progress-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="card-header">
              <h3><BarChart /> Project Progress</h3>
            </div>
            <div className="card-body">
              <div className="progress-circle-container">
                <svg className="progress-circle" viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="80"
                    fill="none"
                    stroke="var(--gray-light)"
                    strokeWidth="20"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="80"
                    fill="none"
                    stroke="var(--secondary-blue)"
                    strokeWidth="20"
                    strokeDasharray={`${dashboardData?.overallProgress * 5.03} 502.4`}
                    strokeLinecap="round"
                    transform="rotate(-90 100 100)"
                  />
                  <text x="100" y="100" textAnchor="middle" dy="7" className="progress-text">
                    {dashboardData?.overallProgress}%
                  </text>
                </svg>
              </div>
              <div className="progress-stats">
                <div className="progress-stat-item">
                  <span className="stat-label">Meetings</span>
                  <span className="stat-number">{dashboardData?.stats.totalMeetings}</span>
                </div>
                <div className="progress-stat-item">
                  <span className="stat-label">Commits</span>
                  <span className="stat-number">{dashboardData?.stats.githubCommits}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Today's Tasks */}
          <motion.div
            className="dashboard-card tasks-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="card-header">
              <h3><Assignment /> Today's Tasks</h3>
            </div>
            <div className="card-body">
              {dashboardData?.todayTasks && dashboardData.todayTasks.length > 0 ? (
                <ul className="tasks-list">
                  {dashboardData.todayTasks.map((task, index) => (
                    <li key={index} className={`task-item ${task.completed ? 'completed' : ''}`}>
                      <input type="checkbox" checked={task.completed} readOnly />
                      <span>{task.title}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Assignment />
                  </div>
                  <h4 className="empty-state-title">No Tasks Today</h4>
                  <p className="empty-state-message">
                    You're all caught up! No tasks are scheduled for today. Keep up the great work on your FYP.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Next Meeting */}
          <motion.div
            className="dashboard-card meeting-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <div className="card-header">
              <h3><Event /> Next Meeting</h3>
            </div>
            <div className="card-body">
              {dashboardData?.nextMeeting && dashboardData.nextMeeting.date !== 'No upcoming meetings' ? (
                <div className="meeting-info">
                  <div className="meeting-detail">
                    <span className="meeting-label">Date</span>
                    <span className="meeting-value">{dashboardData.nextMeeting.date}</span>
                  </div>
                  <div className="meeting-detail">
                    <span className="meeting-label">Time</span>
                    <span className="meeting-value">{dashboardData.nextMeeting.time}</span>
                  </div>
                  <div className="meeting-detail">
                    <span className="meeting-label">Venue</span>
                    <span className="meeting-value">{dashboardData.nextMeeting.venue}</span>
                  </div>
                  <button className="btn-meeting">Join Meeting</button>
                </div>
              ) : (
                <div className="meeting-empty-state">
                  <div className="meeting-empty-icon">
                    <Event />
                  </div>
                  <h4 className="meeting-empty-title">No Upcoming Meetings</h4>
                  <p className="meeting-empty-message">
                    No meetings are currently scheduled. Your supervisor will schedule meetings as needed.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Proposal Info */}
          <motion.div
            className="dashboard-card proposal-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="card-header">
              <h3><Description /> Proposal Information</h3>
            </div>
            <div className="card-body">
              <div className="proposal-info">
                <div className="proposal-detail">
                  <span className="proposal-label">Title</span>
                  <span className="proposal-value">{dashboardData?.proposalTitle}</span>
                </div>
                <div className="proposal-detail">
                  <span className="proposal-label">Group ID</span>
                  <span className="proposal-value">{dashboardData?.groupId}</span>
                </div>
                <div className={`proposal-detail ${dashboardData?.plagiarismScore <= 15 ? 'plagiarism-excellent' :
                  dashboardData?.plagiarismScore <= 25 ? 'plagiarism-good' : 'plagiarism-poor'
                  }`}>
                  <span className="proposal-label">Plagiarism Score</span>
                  <span className="proposal-value" style={{
                    color: dashboardData?.plagiarismScore <= 15 ? 'var(--success-green)' :
                      dashboardData?.plagiarismScore <= 25 ? 'var(--warning-yellow)' : 'var(--error-red)'
                  }}>
                    {dashboardData?.plagiarismScore}%
                  </span>
                </div>
                <div className="proposal-detail">
                  <span className="proposal-label">Status</span>
                  <span className="proposal-badge" style={{
                    background: getStatusColor(dashboardData?.proposalStatus)
                  }}>
                    {dashboardData?.proposalStatus?.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Upcoming Deadlines */}
          <motion.div
            className="dashboard-card deadlines-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75 }}
          >
            <div className="card-header">
              <h3><Schedule /> Upcoming Deadlines</h3>
            </div>
            <div className="card-body">
              {dashboardData?.upcomingDeadlines && dashboardData.upcomingDeadlines.length > 0 ? (
                <ul className="deadlines-list">
                  {dashboardData.upcomingDeadlines.map((deadline, index) => (
                    <li key={index} className="deadline-item">
                      <div className="deadline-info">
                        <span className="deadline-title">{deadline.title}</span>
                        <span className="deadline-date">{deadline.date}</span>
                      </div>
                      <span
                        className="deadline-priority"
                        style={{ background: getPriorityColor(deadline.priority) }}
                      >
                        {deadline.priority}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Schedule />
                  </div>
                  <h4 className="empty-state-title">No Upcoming Deadlines</h4>
                  <p className="empty-state-message">
                    No deadlines are currently scheduled. Stay tuned for updates from your supervisor and coordinator.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Supervisor Info */}
          <motion.div
            className="dashboard-card supervisor-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="card-header">
              <h3><SupervisorAccount /> Supervisor</h3>
            </div>
            <div className="card-body">
              {dashboardData?.supervisor && dashboardData.supervisor.name !== 'Not assigned' ? (
                <div className="supervisor-info">
                  <div className="supervisor-avatar">
                    <SupervisorAccount />
                  </div>
                  <div className="supervisor-details">
                    <h4>{dashboardData.supervisor.name}</h4>
                    <p className="supervisor-email">{dashboardData.supervisor.email}</p>
                    <p className="supervisor-office">{dashboardData.supervisor.office}</p>
                    <button className="btn-contact">Contact Supervisor</button>
                  </div>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <SupervisorAccount />
                  </div>
                  <h4 className="empty-state-title">No Supervisor Assigned</h4>
                  <p className="empty-state-message">
                    Your supervisor will be assigned soon. Please contact the coordinator if you have any questions.
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Group Members */}
          <motion.div
            className="dashboard-card group-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="card-header">
              <h3><Group /> Group Members</h3>
            </div>
            <div className="card-body">
              <ul className="group-list">
                {dashboardData?.groupMembers.map((member, index) => (
                  <li key={index} className="group-member">
                    <div className="member-avatar">
                      <PersonOutline />
                    </div>
                    <span className="member-name">{member}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            className="dashboard-card actions-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85 }}
          >
            <div className="card-header">
              <h3><Dashboard /> Quick Actions</h3>
            </div>
            <div className="card-body">
              <div className="quick-actions-grid">
                <motion.button
                  className="quick-action-btn"
                  onClick={() => navigate('/student/proposal/submit')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="action-icon submit">
                    <CloudUpload />
                  </div>
                  <div className="action-content">
                    <span className="action-title">Submit Proposal</span>
                    <span className="action-desc">Upload your FYP proposal</span>
                  </div>
                </motion.button>

                <motion.button
                  className="quick-action-btn"
                  onClick={() => navigate('/student/logbook')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="action-icon logbook">
                    <Book />
                  </div>
                  <div className="action-content">
                    <span className="action-title">Update Logbook</span>
                    <span className="action-desc">Add new entry</span>
                  </div>
                </motion.button>

                <motion.button
                  className="quick-action-btn"
                  onClick={() => navigate('/student/progress')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="action-icon progress">
                    <BarChart />
                  </div>
                  <div className="action-content">
                    <span className="action-title">View Progress</span>
                    <span className="action-desc">Check milestones</span>
                  </div>
                </motion.button>

                <motion.button
                  className="quick-action-btn"
                  onClick={() => navigate('/student/documents')}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="action-icon documents">
                    <Description />
                  </div>
                  <div className="action-content">
                    <span className="action-title">Documents</span>
                    <span className="action-desc">Manage files</span>
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Proposal Details */}
          <motion.div
            className="dashboard-card proposal-details-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85 }}
          >
            <div className="card-header">
              <h3><Description /> Proposal Details</h3>
            </div>
            <div className="card-body">
              <div className="proposal-details-list">
                <div className="detail-row">
                  <span className="detail-label">Proposal ID:</span>
                  <span className="detail-value">PROP-{dashboardData?.groupId}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Title:</span>
                  <span className="detail-value">{dashboardData?.proposalTitle}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Domain:</span>
                  <span className="detail-value">Machine Learning</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Submission Date:</span>
                  <span className="detail-value">12/10/2025</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Deadline:</span>
                  <span className="detail-value">Not set</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Revisions:</span>
                  <span className="detail-value">0</span>
                </div>
              </div>
            </div>
          </motion.div>





          {/* Recent Activity */}
          <motion.div
            className="dashboard-card activity-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95 }}
          >
            <div className="card-header">
              <h3><Notifications /> Recent Activity</h3>
            </div>
            <div className="card-body">
              {dashboardData?.recentActivities && dashboardData.recentActivities.length > 0 ? (
                <ul className="activity-list">
                  {dashboardData.recentActivities.map((activity, index) => (
                    <li key={index} className={`activity-item ${activity.type}`}>
                      <div className="activity-icon">
                        {activity.type === 'success' && <CheckCircle />}
                        {activity.type === 'info' && <Notifications />}
                        {activity.type === 'warning' && <Warning />}
                      </div>
                      <div className="activity-content">
                        <p className="activity-message">{activity.message}</p>
                        <span className="activity-time">{activity.time}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Notifications />
                  </div>
                  <h4 className="empty-state-title">No Recent Activity</h4>
                  <p className="empty-state-message">
                    Your recent activities will appear here. Start by submitting your proposal or scheduling meetings.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
