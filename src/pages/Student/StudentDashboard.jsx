/**
 * Student Dashboard Page
 * Route: /student/dashboard
 * Purpose: Overview of FYP status and quick access to widgets and charts
 * Updated Header to FYP design with custom colors and single consistent logo
 * Persistent sidebar on desktop, overlay on mobile
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Schedule, Assignment, AccessTime, Event, Notifications as NotificationIcon, Add, UploadFile, CalendarToday,
  SupervisorAccount, Group, Timer, BarChart, PieChart, Logout, ArrowDropDown,
  PersonOutline, Settings, Description, Book, Menu
} from '@mui/icons-material';
import universityLogo from '../../assets/university-logo.png';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: 'Muhammad Hamza' });
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Mock data (unchanged)
  const [progress] = useState(65);
  const [upcomingDeadlines] = useState([
    { title: 'Proposal Submission', date: 'Dec 10, 2025', priority: 'High' },
    { title: 'Midterm Report', date: 'Dec 15, 2025', priority: 'Medium' },
    { title: 'Literature Review', date: 'Dec 20, 2025', priority: 'Low' },
    { title: 'Prototype Demo', date: 'Jan 05, 2026', priority: 'High' },
    { title: 'Final Draft', date: 'Jan 15, 2026', priority: 'High' }
  ]);

  const [todaysTasks, setTodaysTasks] = useState([
    { title: 'Review feedback', completed: false },
    { title: 'Update Gantt chart', completed: true },
    { title: 'Research new references', completed: false },
    { title: 'Prepare meeting notes', completed: false }
  ]);

  const [studyHoursThisWeek] = useState(18.5);
  const [defenseDate] = useState('Jan 20, 2026');
  const [supervisor] = useState({ name: 'Dr. Jane Smith', email: 'jane.smith@university.edu', office: 'Bldg A, Rm 205' });
  const [groupMembers] = useState(['Alice Johnson', 'Bob Lee', 'Carol Wang']);
  const [notifications] = useState([
    { message: 'New feedback from supervisor', time: '2 hours ago', type: 'info' },
    { message: 'Deadline approaching: Proposal', time: '1 day ago', type: 'warning' },
    { message: 'Group meeting scheduled', time: '3 days ago', type: 'success' }
  ]);

  const [weeklyStudyHours] = useState([
    { day: 'Mon', hours: 3.2 },
    { day: 'Tue', hours: 4.1 },
    { day: 'Wed', hours: 2.8 },
    { day: 'Thu', hours: 3.5 },
    { day: 'Fri', hours: 2.9 },
    { day: 'Sat', hours: 1.0 },
    { day: 'Sun', hours: 1.0 }
  ]);

  const [taskCompletion] = useState({ completed: 12, total: 20 });

  useEffect(() => {
    // Load user from localStorage with fallback
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoadingUser(false);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setIsSidebarOpen(false); // Closed by default on all sizes to start from left edge
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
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

  const calculateCountdown = (targetDate) => {
    const now = new Date();
    const target = new Date(targetDate);
    const diff = target - now;
    if (diff < 0) return 'Defense completed!';
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    return `${days}d ${hours}h`;
  };

  const [countdown, setCountdown] = useState('');
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(calculateCountdown(defenseDate));
    }, 1000 * 60 * 60);
    return () => clearInterval(interval);
  }, [defenseDate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAccountDropdown && !event.target.closest('.account-section')) {
        setShowAccountDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAccountDropdown]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  const toggleTask = (index) => {
    const updatedTasks = [...todaysTasks];
    updatedTasks[index].completed = !updatedTasks[index].completed;
    setTodaysTasks(updatedTasks);
  };

  const handleAddTask = () => {
    navigate('/student/tasks/add');
    setShowAccountDropdown(false);
  };

  const handleSubmitDocument = () => {
    navigate('/student/proposal/submit');
    setShowAccountDropdown(false);
  };

  const handleProposalStatus = () => {
    navigate('/student/proposal/status');
    setShowAccountDropdown(false);
  };

  const handleLogbook = () => {
    navigate('/student/logbook');
    setShowAccountDropdown(false);
  };

  const handleDefense = () => {
    navigate('/student/defense');
    setShowAccountDropdown(false);
  };

  const handleDocuments = () => {
    navigate('/student/documents');
    setShowAccountDropdown(false);
  };

  const handleProgress = () => {
    navigate('/student/progress');
    setShowAccountDropdown(false);
  };

  const handleViewSchedule = () => {
    navigate('/student/schedule');
    setShowAccountDropdown(false);
  };

  const handleProfile = () => {
    navigate('/student/profile');
    setShowAccountDropdown(false);
  };

  const handleSettings = () => {
    // TODO: Navigate to settings page if implemented
    alert('App settings');
    setShowAccountDropdown(false);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
  };

  const widgetVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 12 } }
  };

  const dropdownVariants = {
    hidden: { opacity: 0, scale: 0.95, y: -10 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } }
  };

  if (isLoadingUser) {
    return (
      <div className="student-dashboard">
        <div className="loading-skeleton">
          <div className="skeleton-header"></div>
          <div className="skeleton-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-card"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      {/* FYP-style Header with Custom Colors and Single Logo */}
      <header className="fyp-header">
        <div className="header-left">
          <img src={universityLogo} alt="Bahria University" className="header-logo" />
          <span className="university-name">Bahria University</span>
          <motion.button
            className="sidebar-toggle"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Menu className="toggle-icon" />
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
          <motion.button className="notification-btn" whileHover={{ scale: 1.05 }}>
            <NotificationIcon />
          </motion.button>
          <div className="account-section">
            <motion.button
              className="account-btn"
              onClick={() => setShowAccountDropdown(!showAccountDropdown)}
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
                    <span>Student: {user.name}</span>
                  </div>
                  <div className="dropdown-item">
                    <SupervisorAccount className="item-icon" />
                    <span>Supervisor: {supervisor.name}</span>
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
              <li>
                <button onClick={handleAddTask}>
                  <Add className="nav-icon" />
                  <span className="nav-text">Add Task</span>
                </button>
              </li>
              <li>
                <button onClick={handleSubmitDocument}>
                  <UploadFile className="nav-icon" />
                  <span className="nav-text">Submit Document</span>
                </button>
              </li>
              <li>
                <button onClick={handleProposalStatus}>
                  <Description className="nav-icon" />
                  <span className="nav-text">Proposal Status</span>
                </button>
              </li>
              <li>
                <button onClick={handleLogbook}>
                  <Book className="nav-icon" />
                  <span className="nav-text">Logbook</span>
                </button>
              </li>
              <li>
                <button onClick={handleDefense}>
                  <Event className="nav-icon" />
                  <span className="nav-text">Defense Schedule</span>
                </button>
              </li>
              <li>
                <button onClick={handleDocuments}>
                  <Description className="nav-icon" />
                  <span className="nav-text">Documents</span>
                </button>
              </li>
              <li>
                <button onClick={handleProgress}>
                  <BarChart className="nav-icon" />
                  <span className="nav-text">Progress</span>
                </button>
              </li>
              <li>
                <button onClick={handleViewSchedule}>
                  <CalendarToday className="nav-icon" />
                  <span className="nav-text">View Schedule</span>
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
          <motion.div 
            className="dashboard-grid" 
            variants={containerVariants} 
            initial="hidden" 
            animate="visible"
          >
            <motion.div className="widget-card progress-card" variants={widgetVariants}>
              <div className="card-header">
                <BarChart className="card-icon" />
                <h3>Overall Progress</h3>
              </div>
              <div className="progress-circle">
                <div className="progress-value">{progress}%</div>
                <div className="progress-bg">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      background: `conic-gradient(var(--secondary-blue) ${progress * 3.6}deg, var(--gray-light) 0deg)` 
                    }}
                  ></div>
                </div>
              </div>
              <p className="progress-label">Completed milestones</p>
            </motion.div>

            <motion.div className="widget-card deadlines-card" variants={widgetVariants}>
              <div className="card-header">
                <Event className="card-icon" />
                <h3>Upcoming Deadlines</h3>
              </div>
              <ul className="deadlines-list">
                {upcomingDeadlines.slice(0, 5).map((deadline, index) => (
                  <li key={index} className={`deadline-item ${deadline.priority.toLowerCase()}`}>
                    <span className="deadline-title">{deadline.title}</span>
                    <span className="deadline-date">{deadline.date}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div className="widget-card tasks-card" variants={widgetVariants}>
              <div className="card-header">
                <Assignment className="card-icon" />
                <h3>Today's Tasks</h3>
              </div>
              <ul className="tasks-list">
                {todaysTasks.slice(0, 5).map((task, index) => (
                  <li key={index} className={task.completed ? 'completed' : ''} onClick={() => toggleTask(index)}>
                    <input type="checkbox" checked={task.completed} readOnly />
                    <span>{task.title}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div className="widget-card study-hours-card" variants={widgetVariants}>
              <div className="card-header">
                <AccessTime className="card-icon" />
                <h3>Study Hours This Week</h3>
              </div>
              <div className="hours-value">{studyHoursThisWeek}h</div>
              <p className="hours-label">Target: 20h</p>
            </motion.div>

            <motion.div className="widget-card countdown-card" variants={widgetVariants}>
              <div className="card-header">
                <Timer className="card-icon" />
                <h3>Defense Countdown</h3>
              </div>
              <div className="countdown-value">{countdown}</div>
              <p className="countdown-label">Scheduled for {defenseDate}</p>
            </motion.div>

            <motion.div className="widget-card supervisor-card" variants={widgetVariants}>
              <div className="card-header">
                <SupervisorAccount className="card-icon" />
                <h3>Supervisor</h3>
              </div>
              <p className="supervisor-name">{supervisor.name}</p>
              <p className="supervisor-email">{supervisor.email}</p>
              <p className="supervisor-office">{supervisor.office}</p>
            </motion.div>

            <motion.div className="widget-card group-card" variants={widgetVariants}>
              <div className="card-header">
                <Group className="card-icon" />
                <h3>Group Members</h3>
              </div>
              <ul className="group-list">
                {groupMembers.map((member, index) => (
                  <li key={index}>{member}</li>
                ))}
              </ul>
            </motion.div>

            <motion.div className="widget-card notifications-card" variants={widgetVariants}>
              <div className="card-header">
                <NotificationIcon className="card-icon" />
                <h3>Recent Notifications</h3>
              </div>
              <ul className="notifications-list">
                {notifications.map((notif, index) => (
                  <li key={index} className={`notif-item ${notif.type}`}>
                    <span className="notif-message">{notif.message}</span>
                    <span className="notif-time">{notif.time}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div className="widget-card chart-card" variants={widgetVariants}>
              <div className="card-header">
                <AccessTime className="card-icon" />
                <h3>Weekly Study Hours</h3>
              </div>
              <div className="bar-chart-mock">
                <div className="chart-bars">
                  {weeklyStudyHours.map((day, index) => (
                    <div key={index} className="bar-container">
                      <div 
                        className="bar" 
                        style={{ height: `${(day.hours / 5) * 100}%` }}
                        data-hours={day.hours}
                      ></div>
                      <span className="bar-label">{day.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div className="widget-card chart-card" variants={widgetVariants}>
              <div className="card-header">
                <Assignment className="card-icon" />
                <h3>Task Completion</h3>
              </div>
              <div className="pie-chart-mock">
                <div className="pie-bg">
                  <div 
                    className="pie-fill" 
                    style={{ 
                      background: `conic-gradient(var(--success-green) ${taskCompletion.completed / taskCompletion.total * 360}deg, var(--gray-light) 0deg)` 
                    }}
                  >
                    <div className="pie-center">
                      <span>{Math.round((taskCompletion.completed / taskCompletion.total) * 100)}%</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="chart-label">{taskCompletion.completed}/{taskCompletion.total} tasks</p>
            </motion.div>
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;