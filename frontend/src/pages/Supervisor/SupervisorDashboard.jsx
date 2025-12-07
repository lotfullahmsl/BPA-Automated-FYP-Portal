import {
  AccessTime,
  Add,
  Assignment,
  BarChart,
  Book,
  CheckCircle,
  Dashboard,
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
import './SupervisorDashboard.css';

const SupervisorDashboard = () => {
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

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      // TODO: Replace with actual API calls
      // GET /api/supervisor/my-groups
      // GET /api/evaluations/my-assignments
      // GET /api/meetings/supervisor/:id

      setTimeout(() => {
        setDashboardData({
          totalStudents: 15,
          activeGroups: 5,
          pendingReviews: 8,
          pendingEvaluations: 3,
          completedEvaluations: 12,
          upcomingMeetings: 3,
          totalMeetings: 45,
          averageProgress: 72,
          groups: [
            {
              supervision_id: 1,
              group_id: 1,
              assigned_date: '2025-10-15T10:00:00',
              status: 'active',
              proposal: {
                proposal_id: 1,
                title: 'AI-Powered Disease Diagnosis System',
                domain: 'Artificial Intelligence',
                status: 'approved'
              },
              students: [
                { name: 'Ahmed Khan', email: '01-131-192-036@student.bahria.edu.pk', registration: '01-131-192-036' },
                { name: 'Sara Ali', email: '01-131-192-037@student.bahria.edu.pk', registration: '01-131-192-037' },
                { name: 'Hassan Raza', email: '01-131-192-038@student.bahria.edu.pk', registration: '01-131-192-038' }
              ],
              progress: {
                total_milestones: 10,
                completed_milestones: 7,
                progress_percentage: 70
              },
              lastMeeting: '2025-12-01T10:00:00',
              nextMeeting: '2025-12-15T10:00:00'
            },
            {
              supervision_id: 2,
              group_id: 2,
              assigned_date: '2025-10-20T10:00:00',
              status: 'active',
              proposal: {
                proposal_id: 2,
                title: 'Smart Traffic Management System',
                domain: 'Internet of Things',
                status: 'approved'
              },
              students: [
                { name: 'Ali Hassan', email: '01-131-192-040@student.bahria.edu.pk', registration: '01-131-192-040' },
                { name: 'Fatima Khan', email: '01-131-192-041@student.bahria.edu.pk', registration: '01-131-192-041' }
              ],
              progress: {
                total_milestones: 10,
                completed_milestones: 8,
                progress_percentage: 80
              },
              lastMeeting: '2025-12-05T14:00:00',
              nextMeeting: '2025-12-18T14:00:00'
            },
            {
              supervision_id: 3,
              group_id: 3,
              assigned_date: '2025-10-18T10:00:00',
              status: 'active',
              proposal: {
                proposal_id: 3,
                title: 'E-Learning Platform with Adaptive Learning',
                domain: 'Web Development',
                status: 'approved'
              },
              students: [
                { name: 'Usman Ahmed', email: '01-131-192-045@student.bahria.edu.pk', registration: '01-131-192-045' },
                { name: 'Ayesha Malik', email: '01-131-192-046@student.bahria.edu.pk', registration: '01-131-192-046' },
                { name: 'Bilal Khan', email: '01-131-192-047@student.bahria.edu.pk', registration: '01-131-192-047' }
              ],
              progress: {
                total_milestones: 10,
                completed_milestones: 6,
                progress_percentage: 60
              },
              lastMeeting: '2025-11-28T11:00:00',
              nextMeeting: '2025-12-12T11:00:00'
            }
          ],
          pendingLogbookEntries: [
            {
              meeting_id: 1,
              group_id: 1,
              group_name: 'AI-Powered Disease Diagnosis System',
              student_name: 'Ahmed Khan',
              meeting_date: '2025-12-01T10:00:00',
              agenda: 'Discuss implementation progress and database design',
              status: 'pending'
            },
            {
              meeting_id: 2,
              group_id: 2,
              group_name: 'Smart Traffic Management System',
              student_name: 'Ali Hassan',
              meeting_date: '2025-12-05T14:00:00',
              agenda: 'Review sensor integration and data collection',
              status: 'pending'
            }
          ],
          upcomingMeetingsList: [
            {
              meeting_id: 3,
              group_id: 1,
              group_name: 'AI-Powered Disease Diagnosis System',
              meeting_date: '2025-12-15T10:00:00',
              duration_minutes: 60,
              location: 'Room A-205',
              agenda: 'Midterm defense preparation and documentation review'
            },
            {
              meeting_id: 4,
              group_id: 3,
              group_name: 'E-Learning Platform with Adaptive Learning',
              meeting_date: '2025-12-12T11:00:00',
              duration_minutes: 45,
              location: 'Online - Zoom',
              agenda: 'Discuss UI/UX improvements and testing strategy'
            },
            {
              meeting_id: 5,
              group_id: 2,
              group_name: 'Smart Traffic Management System',
              meeting_date: '2025-12-18T14:00:00',
              duration_minutes: 60,
              location: 'Room B-301',
              agenda: 'Final implementation review and deployment planning'
            }
          ],
          pendingEvaluations: [
            {
              evaluation_id: 1,
              proposal_id: 4,
              proposal_title: 'Blockchain-Based Voting System',
              group_id: 4,
              students: ['Zain Ali', 'Hira Ahmed'],
              deadline: '2025-12-20T23:59:59',
              status: 'pending'
            },
            {
              evaluation_id: 2,
              proposal_id: 5,
              proposal_title: 'Mobile Health Monitoring App',
              group_id: 5,
              students: ['Kamran Shah', 'Nida Khan', 'Asad Malik'],
              deadline: '2025-12-22T23:59:59',
              status: 'pending'
            }
          ],
          recentActivities: [
            { message: 'Ahmed Khan submitted logbook entry', time: '2 hours ago', type: 'info', group: 'Group 1' },
            { message: 'Progress report approved for Group 2', time: '5 hours ago', type: 'success', group: 'Group 2' },
            { message: 'Milestone completed by Group 3', time: '1 day ago', type: 'success', group: 'Group 3' },
            { message: 'New evaluation assigned', time: '2 days ago', type: 'warning', group: 'Panel' },
            { message: 'Meeting scheduled with Group 1', time: '3 days ago', type: 'info', group: 'Group 1' }
          ]
        });
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 75) return '#10B981';
    if (percentage >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
    <div className="supervisor-dashboard">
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

          <motion.button className="notification-btn" whileHover={{ scale: 1.05 }}>
            <Notifications />
            <span className="notification-badge">5</span>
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
                <button onClick={() => navigate('/supervisor/profile')}>
                  <PersonOutline /> Profile
                </button>
                <button onClick={() => navigate('/supervisor/settings')}>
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
            <SupervisorAccount />
          </div>
          <div className="profile-info">
            <h3>{user?.first_name} {user?.last_name}</h3>
            <p>{user?.email}</p>
            <span className="profile-role">Supervisor</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <button className="nav-item active" onClick={() => navigate('/supervisor/dashboard')}>
            <Dashboard /> <span>Dashboard</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/students')}>
            <Group /> <span>My Students</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/logbook')}>
            <Book /> <span>Logbook Review</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
            <Assignment /> <span>Evaluations</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/meetings')}>
            <Event /> <span>Meetings</span>
          </button>
        </nav>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="dashboard-main">
        <div className="dashboard-welcome">
          <h2>Welcome back, {user?.first_name} {user?.last_name}!</h2>
          <p>Here's your supervision overview</p>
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
              <Group />
            </div>
            <div className="stat-content">
              <h3>Total Students</h3>
              <p className="stat-value">{dashboardData?.totalStudents}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <SupervisorAccount />
            </div>
            <div className="stat-content">
              <h3>Active Groups</h3>
              <p className="stat-value">{dashboardData?.activeGroups}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <Warning />
            </div>
            <div className="stat-content">
              <h3>Pending Reviews</h3>
              <p className="stat-value">{dashboardData?.pendingReviews}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
              <Event />
            </div>
            <div className="stat-content">
              <h3>Upcoming Meetings</h3>
              <p className="stat-value">{dashboardData?.upcomingMeetings}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #EC4899, #F472B6)' }}>
              <CheckCircle />
            </div>
            <div className="stat-content">
              <h3>Completed Evaluations</h3>
              <p className="stat-value">{dashboardData?.completedEvaluations}</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #14B8A6, #5EEAD4)' }}>
              <Schedule />
            </div>
            <div className="stat-content">
              <h3>Total Meetings</h3>
              <p className="stat-value">{dashboardData?.totalMeetings}</p>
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
              <h3>Avg Progress</h3>
              <p className="stat-value">{dashboardData?.averageProgress}%</p>
            </div>
          </motion.div>

          <motion.div
            className="stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <Assignment />
            </div>
            <div className="stat-content">
              <h3>Pending Evaluations</h3>
              <p className="stat-value">{dashboardData?.pendingEvaluations?.length || 0}</p>
            </div>
          </motion.div>
        </div>

        {/* Main Grid */}
        <div className="dashboard-grid">
          {/* Supervised Groups */}
          <motion.div
            className="dashboard-card groups-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <div className="card-header">
              <h3><Group /> Supervised Groups</h3>
              <button className="btn-view-all" onClick={() => navigate('/supervisor/students')}>
                View All
              </button>
            </div>
            <div className="card-body">
              <div className="groups-list">
                {dashboardData?.groups.slice(0, 3).map((group, index) => (
                  <motion.div
                    key={group.group_id}
                    className="group-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.0 + index * 0.1 }}
                    onClick={() => navigate(`/supervisor/progress/${group.group_id}`)}
                  >
                    <div className="group-header">
                      <h4>{group.proposal.title}</h4>
                      <span className="group-domain">{group.proposal.domain}</span>
                    </div>
                    <div className="group-students">
                      <PersonOutline />
                      <span>{group.students.length} members: {group.students.map(s => s.name.split(' ')[0]).join(', ')}</span>
                    </div>
                    <div className="group-progress">
                      <div className="progress-bar-small">
                        <div
                          className="progress-fill-small"
                          style={{
                            width: `${group.progress.progress_percentage}%`,
                            background: getProgressColor(group.progress.progress_percentage)
                          }}
                        />
                      </div>
                      <span className="progress-text">{group.progress.progress_percentage}%</span>
                    </div>
                    <div className="group-footer">
                      <span className="last-meeting">
                        <Schedule /> Last: {formatDate(group.lastMeeting)}
                      </span>
                      <span className="next-meeting">
                        <Event /> Next: {formatDate(group.nextMeeting)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Pending Logbook Reviews */}
          <motion.div
            className="dashboard-card logbook-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
          >
            <div className="card-header">
              <h3><Book /> Pending Logbook Reviews</h3>
              <button className="btn-view-all" onClick={() => navigate('/supervisor/logbook')}>
                View All
              </button>
            </div>
            <div className="card-body">
              <ul className="logbook-list">
                {dashboardData?.pendingLogbookEntries.map((entry, index) => (
                  <li key={entry.meeting_id} className="logbook-item">
                    <div className="logbook-icon">
                      <Book />
                    </div>
                    <div className="logbook-content">
                      <h4>{entry.group_name}</h4>
                      <p className="logbook-student">{entry.student_name}</p>
                      <p className="logbook-agenda">{entry.agenda}</p>
                      <span className="logbook-date">{formatDateTime(entry.meeting_date)}</span>
                    </div>
                    <button className="btn-review">Review</button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Upcoming Meetings */}
          <motion.div
            className="dashboard-card meetings-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
          >
            <div className="card-header">
              <h3><Event /> Upcoming Meetings</h3>
              <button className="btn-add" onClick={() => navigate('/supervisor/meetings')}>
                <Add /> Schedule
              </button>
            </div>
            <div className="card-body">
              <ul className="meetings-list">
                {dashboardData?.upcomingMeetingsList.map((meeting, index) => (
                  <li key={meeting.meeting_id} className="meeting-item">
                    <div className="meeting-date">
                      <span className="meeting-day">{new Date(meeting.meeting_date).getDate()}</span>
                      <span className="meeting-month">{new Date(meeting.meeting_date).toLocaleDateString('en-US', { month: 'short' })}</span>
                    </div>
                    <div className="meeting-details">
                      <h4>{meeting.group_name}</h4>
                      <p className="meeting-time">
                        <AccessTime /> {new Date(meeting.meeting_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({meeting.duration_minutes} min)
                      </p>
                      <p className="meeting-location">{meeting.location}</p>
                      <p className="meeting-agenda">{meeting.agenda}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Pending Evaluations */}
          <motion.div
            className="dashboard-card evaluations-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            <div className="card-header">
              <h3><Assignment /> Pending Evaluations</h3>
              <button className="btn-view-all" onClick={() => navigate('/supervisor/evaluate')}>
                View All
              </button>
            </div>
            <div className="card-body">
              <ul className="evaluations-list">
                {dashboardData?.pendingEvaluations.map((evaluation, index) => (
                  <li key={evaluation.evaluation_id} className="evaluation-item">
                    <div className="evaluation-content">
                      <h4>{evaluation.proposal_title}</h4>
                      <p className="evaluation-students">
                        <PersonOutline /> {evaluation.students.join(', ')}
                      </p>
                      <span className="evaluation-deadline">
                        <Schedule /> Deadline: {formatDate(evaluation.deadline)}
                      </span>
                    </div>
                    <button className="btn-evaluate" onClick={() => navigate(`/supervisor/evaluate/${evaluation.proposal_id}`)}>
                      Evaluate
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            className="dashboard-card activity-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
          >
            <div className="card-header">
              <h3><Notifications /> Recent Activity</h3>
            </div>
            <div className="card-body">
              <ul className="activity-list">
                {dashboardData?.recentActivities.map((activity, index) => (
                  <li key={index} className={`activity-item ${activity.type}`}>
                    <div className="activity-icon">
                      {activity.type === 'success' && <CheckCircle />}
                      {activity.type === 'info' && <Notifications />}
                      {activity.type === 'warning' && <Warning />}
                    </div>
                    <div className="activity-content">
                      <p className="activity-message">{activity.message}</p>
                      <div className="activity-meta">
                        <span className="activity-group">{activity.group}</span>
                        <span className="activity-time">{activity.time}</span>
                      </div>
                    </div>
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
            transition={{ delay: 1.4 }}
          >
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="card-body">
              <div className="actions-grid">
                <button className="action-btn" onClick={() => navigate('/supervisor/meetings')}>
                  <Event />
                  <span>Schedule Meeting</span>
                </button>
                <button className="action-btn" onClick={() => navigate('/supervisor/logbook')}>
                  <Book />
                  <span>Review Logbook</span>
                </button>
                <button className="action-btn" onClick={() => navigate('/supervisor/students')}>
                  <BarChart />
                  <span>View Progress</span>
                </button>
                <button className="action-btn" onClick={() => navigate('/supervisor/evaluate')}>
                  <Assignment />
                  <span>Evaluate Proposal</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default SupervisorDashboard;
