/**
 * Supervisor Dashboard Page
 * Route: /supervisor/dashboard
 * Purpose: Overview of all assigned students
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Group, Assessment, Warning, Event, Timeline, Assignment, CheckCircle,
  Description, Schedule, People, AccountCircle, Menu, ArrowDropDown,
  PersonOutline, Settings, Logout, Dashboard
} from '@mui/icons-material';
import universityLogo from '../../assets/university-logo.png';
import './SupervisorDashboard.css';

const SupervisorDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [user, setUser] = useState({ name: 'Dr. John Doe' });
  const [stats, setStats] = useState({
    totalStudents: 0,
    averageProgress: 0,
    pendingEvaluations: 0
  });
  const [alerts, setAlerts] = useState([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [pendingVerifications, setPendingVerifications] = useState([]);

  // Mock data load
  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setStats({
        totalStudents: 45,
        averageProgress: 78,
        pendingEvaluations: 12
      });
      setAlerts([
        { id: 1, student: 'Muhammad Hamza', issue: 'Low progress (45%)', date: '2025-12-05' },
        { id: 2, student: 'Aisha Khan', issue: 'Missed deadline', date: '2025-12-04' }
      ]);
      setUpcomingMeetings([
        { id: 1, title: 'Weekly Review - Group A', date: '2025-12-07 10:00 AM', students: 5 },
        { id: 2, title: 'Progress Meeting - Group B', date: '2025-12-10 2:00 PM', students: 6 }
      ]);
      setRecentActivity([
        { id: 1, action: 'Logbook submitted by Ali Raza', date: '2025-12-06 09:30 AM' },
        { id: 2, action: 'Evaluation completed for Fatima Ali', date: '2025-12-05 04:15 PM' }
      ]);
      setPendingVerifications([
        { id: 1, student: 'Muhammad Hamza', week: 'Week 12', submitted: '2025-12-05' },
        { id: 2, student: 'Sara Ahmed', week: 'Week 11', submitted: '2025-12-04' }
      ]);
      setLoading(false);
    }, 1500);
  }, []);

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString([], { timeStyle: 'short' });
      setCurrentTime(timeString);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setIsSidebarOpen(false);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleAccountToggle = () => {
    setShowAccountDropdown(!showAccountDropdown);
  };

  const handleAccountClose = () => {
    setShowAccountDropdown(false);
  };

  const handleProfile = () => {
    navigate('/supervisor/profile');
    handleAccountClose();
  };

  const handleSettings = () => {
    // TODO: Navigate to settings if implemented
    console.log('Opening settings...'); // Placeholder for functionality
    handleAccountClose();
  };

  const handleLogout = () => {
    // Simulate logout
    console.log('Logging out...'); // Placeholder
    navigate('/login');
    handleAccountClose();
  };

  const handleDashboard = () => {
    // Already on this page
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleMyStudents = () => {
    navigate('/supervisor/students');
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleStudentProgress = () => {
    // Navigate to a sample student progress page (replace '1' with dynamic ID in real app)
    navigate('/supervisor/student/1');
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleLogbookReview = () => {
    navigate('/supervisor/logbooks');
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleEvaluation = () => {
    navigate('/supervisor/evaluations');
    if (isMobile) setIsSidebarOpen(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120 } }
  };

  const dropdownVariants = {
    hidden: { opacity: 0, scale: 0.95, y: -10 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="loading-spinner"
        />
        Loading Dashboard...
      </div>
    );
  }

  const handleViewAllStudents = () => navigate('/supervisor/students');
  const handleReviewLogbooks = () => navigate('/supervisor/logbooks');
  const handleScheduleMeeting = () => navigate('/supervisor/schedule');

  const isActive = (path) => location.pathname === path;

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <img src={universityLogo} alt="Bahria University" className="header-logo" />
          <span className="university-name">Bahria University</span>
          <motion.button
            className="sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Menu />
          </motion.button>
        </div>
        <div className="header-center">
          <h1>Supervisor Dashboard</h1>
        </div>
        <div className="header-right">
          <div className="time-container">
            <div className="time-circle">
              <span className="current-time">{currentTime}</span>
            </div>
          </div>
          <div className="account-section">
            <motion.button
              className="account-btn"
              onClick={handleAccountToggle}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="user-name">{user.name}</span>
              <ArrowDropDown className={`arrow-icon ${showAccountDropdown ? 'rotated' : ''}`} />
            </motion.button>
            <AnimatePresence>
              {showAccountDropdown && (
                <motion.div 
                  className="account-dropdown" 
                  variants={dropdownVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                >
                  <div className="dropdown-header">
                    <h4>Account</h4>
                  </div>
                  <div className="dropdown-item">
                    <PersonOutline className="item-icon" />
                    <span>Supervisor: {user.name}</span>
                  </div>
                  <div className="dropdown-section">
                    <motion.button 
                      className="dropdown-item-btn" 
                      onClick={handleProfile}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <PersonOutline className="item-icon" /> Profile
                    </motion.button>
                    <motion.button 
                      className="dropdown-item-btn" 
                      onClick={handleSettings}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Settings className="item-icon" /> Settings
                    </motion.button>
                    <motion.button 
                      className="dropdown-item-btn logout-item" 
                      onClick={handleLogout}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Logout className="item-icon" /> Logout
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      <div className="dashboard-wrapper">
        <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-brand">
            <h2>Bahria University</h2>
          </div>
          <nav className="sidebar-nav">
            <ul>
              <li className={isActive('/supervisor/dashboard') ? 'active' : ''}>
                <button onClick={handleDashboard}>
                  <Dashboard className="nav-icon" />
                  <span className="nav-text">Supervisor Dashboard</span>
                </button>
              </li>
              <li className={isActive('/supervisor/students') ? 'active' : ''}>
                <button onClick={handleMyStudents}>
                  <People className="nav-icon" />
                  <span className="nav-text">My Students</span>
                </button>
              </li>
              <li className={isActive('/supervisor/student') ? 'active' : ''}>
                <button onClick={handleStudentProgress}>
                  <Assessment className="nav-icon" />
                  <span className="nav-text">Student Progress</span>
                </button>
              </li>
              <li className={isActive('/supervisor/logbooks') ? 'active' : ''}>
                <button onClick={handleLogbookReview}>
                  <Description className="nav-icon" />
                  <span className="nav-text">Logbook Review</span>
                </button>
              </li>
              <li className={isActive('/supervisor/evaluations') ? 'active' : ''}>
                <button onClick={handleEvaluation}>
                  <Assignment className="nav-icon" />
                  <span className="nav-text">Evaluation</span>
                </button>
              </li>
              <li className="logout-item">
                <button onClick={handleLogout}>
                  <Logout className="nav-icon" />
                  <span className="nav-text">Logout</span>
                </button>
              </li>
            </ul>
          </nav>
        </aside>
        {isSidebarOpen && isMobile && (
          <div 
            className={`sidebar-overlay ${isSidebarOpen ? 'open' : ''}`} 
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        <main className="dashboard-main">
          <div className="dashboard-container">
            {/* Stats Cards */}
            <div className="stats-grid">
              <motion.div className="stat-card total-students" variants={cardVariants}>
                <div className="stat-icon"><Group /></div>
                <div className="stat-content">
                  <h3>{stats.totalStudents}</h3>
                  <p>Total Students</p>
                </div>
              </motion.div>
              <motion.div className="stat-card avg-progress" variants={cardVariants}>
                <div className="stat-icon"><Assessment /></div>
                <div className="stat-content">
                  <h3>{stats.averageProgress}%</h3>
                  <p>Average Progress</p>
                </div>
              </motion.div>
              <motion.div className="stat-card pending-evals" variants={cardVariants}>
                <div className="stat-icon"><Warning /></div>
                <div className="stat-content">
                  <h3>{stats.pendingEvaluations}</h3>
                  <p>Pending Evaluations</p>
                </div>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <motion.button onClick={handleViewAllStudents} whileHover={{ scale: 1.05 }} className="action-btn view-students">
                <People /> View All Students
              </motion.button>
              <motion.button onClick={handleReviewLogbooks} whileHover={{ scale: 1.05 }} className="action-btn review-logbooks">
                <Description /> Review Logbooks
              </motion.button>
              <motion.button onClick={handleScheduleMeeting} whileHover={{ scale: 1.05 }} className="action-btn schedule-meeting">
                <Schedule /> Schedule Meeting
              </motion.button>
            </div>

            <div className="widgets-grid">
              {/* Alerts Widget */}
              <motion.section className="widget alerts-widget" variants={cardVariants}>
                <h2><Warning /> Alerts</h2>
                <div className="alerts-list">
                  {alerts.map(alert => (
                    <div key={alert.id} className="alert-item">
                      <div className="alert-icon"><Warning /></div>
                      <div className="alert-details">
                        <h4>{alert.student}</h4>
                        <p>{alert.issue}</p>
                        <span className="alert-date">{alert.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Upcoming Meetings Widget */}
              <motion.section className="widget meetings-widget" variants={cardVariants}>
                <h2><Event /> Upcoming Meetings</h2>
                <div className="meetings-list">
                  {upcomingMeetings.map(meeting => (
                    <div key={meeting.id} className="meeting-item">
                      <div className="meeting-time">{meeting.date}</div>
                      <h4>{meeting.title}</h4>
                      <p>{meeting.students} students</p>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Recent Activity Feed */}
              <motion.section className="widget activity-widget" variants={cardVariants}>
                <h2><Timeline /> Recent Activity</h2>
                <div className="activity-feed">
                  {recentActivity.map(activity => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-dot"></div>
                      <div className="activity-content">
                        <p>{activity.action}</p>
                        <span className="activity-date">{activity.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>

              {/* Pending Logbook Verifications */}
              <motion.section className="widget verifications-widget" variants={cardVariants}>
                <h2><Assignment /> Pending Verifications</h2>
                <div className="verifications-list">
                  {pendingVerifications.map(verification => (
                    <div key={verification.id} className="verification-item">
                      <div className="verification-details">
                        <h4>{verification.student}</h4>
                        <p>Week {verification.week} - Submitted {verification.submitted}</p>
                      </div>
                      <button className="verify-btn"><CheckCircle /> Verify</button>
                    </div>
                  ))}
                </div>
              </motion.section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SupervisorDashboard;