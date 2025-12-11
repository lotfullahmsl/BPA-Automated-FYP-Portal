import {
  AccessTime,
  Add,
  Assignment,
  Book,
  CheckCircle,
  Dashboard,
  Event,
  Folder,
  Group,
  Logout,
  Menu,
  Notifications,
  PersonOutline,
  RateReview,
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

      if (!token) {
        setIsLoading(false);
        return;
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch supervised groups
      const groupsRes = await fetch('http://localhost:5000/api/supervision/my-groups', { headers });
      const groupsData = groupsRes.ok ? await groupsRes.json() : null;

      // Fetch evaluations
      const evaluationsRes = await fetch('http://localhost:5000/api/evaluations/my-assignments', { headers });
      const evaluationsData = evaluationsRes.ok ? await evaluationsRes.json() : null;

      const groups = groupsData?.groups || [];
      const evaluations = evaluationsData?.assignments || [];

      // Calculate statistics
      const totalStudents = groups.reduce((sum, g) => sum + (g.students?.length || 0), 0);
      const activeGroups = groups.filter(g => g.supervision?.status === 'active').length;

      // Get all meetings from all groups
      let allMeetings = [];
      let allLogbookEntries = [];

      for (const group of groups) {
        try {
          const meetingsRes = await fetch(`http://localhost:5000/api/meetings/group/${group.supervision.group_id}`, { headers });
          if (meetingsRes.ok) {
            const meetingsData = await meetingsRes.json();
            allMeetings = [...allMeetings, ...(meetingsData.meetings || []).map(m => ({
              ...m,
              group_name: group.proposal?.title || `Group ${group.supervision.group_id}`
            }))];
          }

          const logbookRes = await fetch(`http://localhost:5000/api/logbook/group/${group.supervision.group_id}`, { headers });
          if (logbookRes.ok) {
            const logbookData = await logbookRes.json();
            allLogbookEntries = [...allLogbookEntries, ...(logbookData.entries || []).map(e => ({
              ...e,
              group_name: group.proposal?.title || `Group ${group.supervision.group_id}`,
              group_id: group.supervision.group_id
            }))];
          }
        } catch (err) {
          console.error(`Error fetching data for group ${group.supervision.group_id}:`, err);
        }
      }

      // Filter pending logbook entries
      const pendingLogbookEntries = allLogbookEntries
        .filter(e => e.status === 'pending')
        .slice(0, 5);

      // Filter upcoming meetings
      const now = new Date();
      const upcomingMeetingsList = allMeetings
        .filter(m => new Date(m.meeting_date) > now)
        .sort((a, b) => new Date(a.meeting_date) - new Date(b.meeting_date))
        .slice(0, 5);

      // Filter pending evaluations
      const pendingEvaluations = evaluations
        .filter(e => !e.evaluation_status?.completed)
        .map(e => ({
          evaluation_id: e.evaluation_id,
          proposal_id: e.proposal?.proposal_id,
          proposal_title: e.proposal?.title,
          group_id: e.proposal?.group_id,
          students: e.students?.map(s => s.name) || [],
          deadline: null,
          status: 'pending'
        }));

      const completedEvaluations = evaluations.filter(e => e.evaluation_status?.completed).length;

      // Calculate average progress
      const progressValues = groups.map(g => g.progress?.progress_percentage || 0);
      const averageProgress = progressValues.length > 0
        ? Math.round(progressValues.reduce((sum, val) => sum + val, 0) / progressValues.length) || 0
        : 0;

      // Recent activities - combine multiple sources
      const recentActivities = [];

      // Add logbook activities
      allLogbookEntries.slice(0, 3).forEach(entry => {
        const entryDate = entry.created_at || entry.meeting_date;
        if (entryDate && entryDate !== '1970-01-01T00:00:00.000Z') {
          recentActivities.push({
            message: entry.status === 'approved'
              ? `Logbook entry approved for ${entry.group_name}`
              : `New logbook entry from ${entry.group_name}`,
            time: new Date(entryDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            }),
            type: entry.status === 'approved' ? 'success' : 'info',
            group: `Group ${entry.group_id}`
          });
        }
      });

      // Add meeting activities
      allMeetings.slice(0, 2).forEach(meeting => {
        const meetingDate = meeting.meeting_date || meeting.created_at;
        if (meetingDate && meetingDate !== '1970-01-01T00:00:00.000Z') {
          recentActivities.push({
            message: `Meeting scheduled with ${meeting.group_name}`,
            time: new Date(meetingDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            }),
            type: 'info',
            group: meeting.group_name
          });
        }
      });

      // Add evaluation activities
      evaluations.slice(0, 2).forEach(evaluation => {
        if (evaluation.evaluation_status?.completed) {
          const evalDate = evaluation.evaluation_status.completed_at || evaluation.created_at;
          if (evalDate && evalDate !== '1970-01-01T00:00:00.000Z') {
            recentActivities.push({
              message: `Proposal evaluation completed for ${evaluation.proposal?.title}`,
              time: new Date(evalDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              }),
              type: 'success',
              group: `Group ${evaluation.proposal?.group_id}`
            });
          }
        }
      });

      // Sort by most recent and limit to 5
      recentActivities.sort((a, b) => new Date(b.time) - new Date(a.time));
      const limitedActivities = recentActivities.slice(0, 5);

      // If no real activities, add some default ones
      if (limitedActivities.length === 0) {
        limitedActivities.push(
          {
            message: 'Welcome to your supervision dashboard',
            time: new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            }),
            type: 'info',
            group: 'System'
          },
          {
            message: 'Start supervising groups to see activities here',
            time: new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            }),
            type: 'info',
            group: 'System'
          }
        );
      }

      setDashboardData({
        totalStudents,
        activeGroups,
        pendingReviews: pendingLogbookEntries.length,
        pendingEvaluationsCount: pendingEvaluations.length,
        completedEvaluations,
        upcomingMeetings: upcomingMeetingsList.length,
        totalMeetings: allMeetings.length,
        averageProgress,
        groups,
        pendingLogbookEntries,
        upcomingMeetingsList,
        pendingEvaluations,
        recentActivities: limitedActivities
      });
      setIsLoading(false);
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
          <button className="nav-item" onClick={() => navigate('/supervisor/progress')}>
            <TrendingUp /> <span>Progress Review</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/defense-evaluations')}>
            <RateReview /> <span>Defense Evaluations</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
            <Assignment /> <span>Proposal Evaluations</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/meetings')}>
            <Event /> <span>Meetings</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/documents')}>
            <Folder /> <span>Documents</span>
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
              <p className="stat-value">{dashboardData?.pendingEvaluationsCount || 0}</p>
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
              {dashboardData?.groups?.length > 0 ? (
                <div className="groups-list">
                  {dashboardData.groups.slice(0, 3).map((group, index) => (
                    <motion.div
                      key={group.group_id}
                      className="group-item"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.0 + index * 0.1 }}
                      onClick={() => navigate(`/supervisor/progress/${group.group_id}`)}
                    >
                      <div className="group-header">
                        <h4>{group.proposal?.title || 'Untitled Project'}</h4>
                        <span className="group-domain">{group.proposal?.domain || 'N/A'}</span>
                      </div>
                      <div className="group-students">
                        <PersonOutline />
                        <span>{group.students?.length || 0} members: {group.students?.map(s => s.name.split(' ')[0]).join(', ') || 'N/A'}</span>
                      </div>
                      <div className="group-progress">
                        <div className="progress-bar-small">
                          <div
                            className="progress-fill-small"
                            style={{
                              width: `${group.progress?.progress_percentage || 0}%`,
                              background: getProgressColor(group.progress?.progress_percentage || 0)
                            }}
                          />
                        </div>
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
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <Group />
                  </div>
                  <h4>No Supervised Groups</h4>
                  <p>You haven't been assigned any groups to supervise yet. Contact the coordinator for group assignments.</p>
                </div>
              )}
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
              {dashboardData?.pendingLogbookEntries?.length > 0 ? (
                <ul className="logbook-list">
                  {dashboardData.pendingLogbookEntries.map((entry, index) => (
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
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <Book />
                  </div>
                  <h4>No Pending Reviews</h4>
                  <p>All logbook entries have been reviewed. New entries will appear here when students submit them.</p>
                </div>
              )}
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
              {dashboardData?.upcomingMeetingsList?.length > 0 ? (
                <ul className="meetings-list">
                  {dashboardData.upcomingMeetingsList.map((meeting, index) => (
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
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <Event />
                  </div>
                  <h4>No Upcoming Meetings</h4>
                  <p>Schedule meetings with your supervised groups to track their progress and provide guidance.</p>
                  <button className="btn-empty-action" onClick={() => navigate('/supervisor/meetings')}>
                    <Add /> Schedule Meeting
                  </button>
                </div>
              )}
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
              {dashboardData?.pendingEvaluations?.length > 0 ? (
                <ul className="evaluations-list">
                  {dashboardData.pendingEvaluations.map((evaluation, index) => (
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
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">
                    <Assignment />
                  </div>
                  <h4>No Pending Evaluations</h4>
                  <p>All assigned proposal evaluations have been completed. New evaluation assignments will appear here.</p>
                </div>
              )}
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
        </div>
      </main>
    </div>
  );
};

export default SupervisorDashboard;
