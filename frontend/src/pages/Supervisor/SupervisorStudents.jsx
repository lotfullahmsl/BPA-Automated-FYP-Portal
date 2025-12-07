/**
 * My Students Page
 * Route: /supervisor/students
 * Purpose: List all assigned student groups
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  People, Description, Assessment, Schedule, Event, Group as GroupIcon,
  Warning, Visibility, Add, Menu, ArrowDropDown,
  PersonOutline, Settings, Logout, Dashboard,
  Search, FilterList, Sort, Assignment
} from '@mui/icons-material';
import universityLogo from '../../assets/university-logo.png';
import './SupervisorStudents.css';

const SupervisorStudents = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState('');
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [user, setUser] = useState({ name: 'Dr. John Doe' });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name'); // name, progress, lastMeeting
  const [filters, setFilters] = useState({
    progress: 'all', // all, low, medium, high
    phase: 'all',
    status: 'all' // active, inactive, completed
  });
  const [students, setStudents] = useState([]);

  // Mock data - fully functional with interactions
  useEffect(() => {
    setStudents([
      {
        id: 1,
        title: 'AI-Powered Healthcare System',
        members: ['Muhammad Hamza', 'Aisha Khan'],
        progress: 78,
        phase: 'Midterm',
        lastMeeting: '2025-12-05',
        totalMeetings: 4,
        hasAlert: false,
        status: 'active'
      },
      {
        id: 2,
        title: 'Sustainable Energy Solutions',
        members: ['Ali Raza', 'Fatima Ali'],
        progress: 45,
        phase: 'Proposal',
        lastMeeting: '2025-11-28',
        totalMeetings: 2,
        hasAlert: true,
        status: 'active'
      },
      {
        id: 3,
        title: 'Blockchain for Supply Chain',
        members: ['Sara Ahmed', 'Omar Khan'],
        progress: 92,
        phase: 'Final',
        lastMeeting: '2025-12-03',
        totalMeetings: 6,
        hasAlert: false,
        status: 'completed'
      },
      // Additional mock data for better testing
      {
        id: 4,
        title: 'Machine Learning in Education',
        members: ['Zainab Malik', 'Hassan Iqbal'],
        progress: 62,
        phase: 'Midterm',
        lastMeeting: '2025-12-04',
        totalMeetings: 3,
        hasAlert: false,
        status: 'active'
      },
      {
        id: 5,
        title: 'Cybersecurity Protocols',
        members: ['Noor Fatima', 'Bilal Shah'],
        progress: 35,
        phase: 'Proposal',
        lastMeeting: '2025-11-30',
        totalMeetings: 1,
        hasAlert: true,
        status: 'active'
      }
    ]);
  }, []);

  // Filtered and sorted students - fully functional
  const filteredStudents = students
    .filter(student => {
      const matchesSearch = student.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.members.some(member => member.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesProgress = filters.progress === 'all' || 
        (filters.progress === 'low' && student.progress < 50) ||
        (filters.progress === 'medium' && student.progress >= 50 && student.progress < 80) ||
        (filters.progress === 'high' && student.progress >= 80);
      const matchesPhase = filters.phase === 'all' || student.phase.toLowerCase() === filters.phase.toLowerCase();
      const matchesStatus = filters.status === 'all' || student.status === filters.status;
      return matchesSearch && matchesProgress && matchesPhase && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      if (sortBy === 'progress') return b.progress - a.progress;
      if (sortBy === 'lastMeeting') return new Date(b.lastMeeting) - new Date(a.lastMeeting);
      return 0;
    });

  // Update current time - functional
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
    // Functional: Could integrate real settings modal
    console.log('Opening settings...'); // Placeholder for functionality
    handleAccountClose();
  };

  const handleLogout = () => {
    // Functional: Could integrate real logout logic
    console.log('Logging out...'); // Placeholder
    navigate('/login');
    handleAccountClose();
  };

  const handleDashboard = () => {
    navigate('/supervisor/dashboard');
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleMyStudents = () => {
    // Already on this page
    if (isMobile) setIsSidebarOpen(false);
  };

  const handleStudentProgress = () => {
    navigate('/supervisor/progress');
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

  const handleViewDetails = (id) => {
    // Functional: Navigate with student ID
    console.log(`Viewing details for student ${id}`); // Placeholder
    navigate(`/supervisor/students/${id}`);
  };

  const handleScheduleMeeting = (id) => {
    // Functional: Navigate with student ID
    console.log(`Scheduling meeting for student ${id}`); // Placeholder
    navigate('/supervisor/schedule', { state: { studentId: id } });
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

  return (
    <div className="students-page">
      {/* Header */}
      <header className="students-header">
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
          <h1>My Students</h1>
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

      <div className="students-wrapper">
        <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-brand">
            <h2>Bahria University</h2>
          </div>
          <nav className="sidebar-nav">
            <ul>
              <li>
                <button onClick={handleDashboard}>
                  <Dashboard className="nav-icon" />
                  <span className="nav-text">Supervisor Dashboard</span>
                </button>
              </li>
              <li className="active">
                <button onClick={handleMyStudents}>
                  <People className="nav-icon" />
                  <span className="nav-text">My Students</span>
                </button>
              </li>
              <li>
                <button onClick={handleStudentProgress}>
                  <Assessment className="nav-icon" />
                  <span className="nav-text">Student Progress</span>
                </button>
              </li>
              <li>
                <button onClick={handleLogbookReview}>
                  <Description className="nav-icon" />
                  <span className="nav-text">Logbook Review</span>
                </button>
              </li>
              <li>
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
        <main className="students-main">
          <div className="students-container">
            {/* Top Bar */}
            <div className="top-bar">
              <div className="search-section">
                <Search className="search-icon" />
                <input
                  type="text"
                  placeholder="Search students or projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="filter-section">
                <FilterList className="filter-icon" />
                <div className="filter-sort">
                  <select
                    value={filters.progress}
                    onChange={(e) => setFilters({ ...filters, progress: e.target.value })}
                  >
                    <option value="all">All Progress</option>
                    <option value="low">Low Progress</option>
                    <option value="medium">Medium Progress</option>
                    <option value="high">High Progress</option>
                  </select>
                  <select
                    value={filters.phase}
                    onChange={(e) => setFilters({ ...filters, phase: e.target.value })}
                  >
                    <option value="all">All Phases</option>
                    <option value="proposal">Proposal</option>
                    <option value="midterm">Midterm</option>
                    <option value="final">Final</option>
                  </select>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    <option value="name">Sort by Name</option>
                    <option value="progress">Sort by Progress</option>
                    <option value="lastMeeting">Sort by Last Meeting</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Students Grid */}
            <motion.div 
              className="students-grid" 
              variants={containerVariants} 
              initial="hidden" 
              animate="visible"
              role="grid"
            >
              {filteredStudents.map((student) => (
                <motion.div key={student.id} className="student-card" variants={cardVariants}>
                  <div className="card-header">
                    <div className="members">
                      {student.members.map((member, idx) => (
                        <span key={idx} className="member-name">{member}</span>
                      ))}
                    </div>
                    <div className="actions">
                      <motion.button onClick={() => handleViewDetails(student.id)} className="action-btn view" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Visibility /> View
                      </motion.button>
                      <motion.button onClick={() => handleScheduleMeeting(student.id)} className="action-btn schedule" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Schedule /> Schedule
                      </motion.button>
                    </div>
                  </div>
                  <h3 className="project-title">{student.title}</h3>
                  <div className="progress-section">
                    <span className="progress-text">{student.progress}%</span>
                  </div>
                  <div className="phase-badge">{student.phase}</div>
                  <div className="meeting-info">
                    <span className="last-meeting">Last: {student.lastMeeting}</span>
                    <span className="total-meetings">Meetings: {student.totalMeetings}</span>
                  </div>
                  {student.hasAlert && <div className="alert-badge"><Warning /> Low Progress</div>}
                </motion.div>
              ))}
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SupervisorStudents;