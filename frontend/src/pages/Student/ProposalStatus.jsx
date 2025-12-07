/**
 * Proposal Status Page
 * Route: /student/proposal/status
 * Purpose: Track proposal evaluation and approval status
 */

// In ProposalStatus.jsx - FIXED imports (top of file)
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion'; // Re-added if needed for animations
import { 
  Timeline, TimelineItem, TimelineOppositeContent, TimelineSeparator, 
  TimelineConnector, TimelineContent, TimelineDot 
} from '@mui/lab';
import { 
  CheckCircle, Schedule, Description as DraftIcon, CloudDownload, Visibility, Edit,  // FIXED: Use 'Description' as 'DraftIcon' (standard MUI icon)
  Person, Dashboard as DashboardIcon, Description as DescriptionIcon, Logout, 
  PersonOutline, Settings, Warning, Error as ErrorIcon, Info as InfoIcon
} from '@mui/icons-material';
import './ProposalStatus.css';

const ProposalStatus = () => {
  const navigate = useNavigate();
  // FIX: Initialize user state with localStorage load directly (avoids setState in useEffect)
  const [user] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : { name: 'MUHAMMAD HAMZA', id: '01-131232-057', email: '01-131232-057@student.bahria.edu.pk' };
  });
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Mock proposal data
  const [proposal, setProposal] = useState({
    id: 'PROP-1734567890',
    title: 'AI-Powered Predictive Maintenance System for Industrial IoT',
    submissionDate: '2025-11-15',
    deadline: '2025-12-31',
    status: 'Under Review', // Draft, Submitted, Under Review, Evaluated, Approved, Rejected
    similarityPercentage: 8.5,
    panelMembers: [
      { name: 'Dr. Ahmed Khan', role: 'Supervisor', status: 'Pending' },
      { name: 'Prof. Sara Ali', role: 'Evaluator 1', status: 'Completed' },
      { name: 'Dr. Bilal Ahmed', role: 'Evaluator 2', status: 'Pending' }
    ],
    scores: [
      { criteria: 'Originality', score: 8.5, max: 10 },
      { criteria: 'Feasibility', score: 7.8, max: 10 },
      { criteria: 'Innovation', score: 9.0, max: 10 },
      { criteria: 'Clarity', score: 8.2, max: 10 }
    ],
    comments: [
      { author: 'Prof. Sara Ali', date: '2025-11-20', text: 'Strong methodology section, but expand on ethical considerations.' },
      { author: 'System', date: '2025-11-15', text: 'Initial plagiarism check completed.' }
    ],
    requiresRevision: false
  });

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAccountDropdown && !event.target.closest('.welcome-section')) {
        setShowAccountDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAccountDropdown]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'var(--success-green)';
      case 'Under Review':
      case 'Revision Required': return 'var(--warning-yellow)';
      case 'Rejected': return 'var(--error-red)';
      case 'Submitted': return 'var(--secondary-blue)';
      case 'Draft': return 'var(--gray-medium)';
      default: return 'var(--gray-medium)';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved': return <CheckCircle />;
      case 'Under Review': return <Schedule />;
      case 'Submitted': return <InfoIcon />;
      case 'Draft': return <DraftIcon />;
      case 'Rejected': return <ErrorIcon />;
      default: return <InfoIcon />;
    }
  };

  const handleDownloadPDF = () => {
    // Mock download
    alert('Downloading PDF...');
  };

  const handleViewReport = () => {
    // Mock view
    alert('Opening plagiarism report...');
  };

  const handleSubmitRevision = () => {
    // Mock revision
    alert('Redirecting to revision submission...');
    navigate('/student/proposal/revise');
  };

  const goToDashboard = () => {
    navigate('/student/dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  const handleAccountClick = () => {
    setShowAccountDropdown(!showAccountDropdown);
  };

  const dropdownVariants = {
    hidden: { opacity: 0, scale: 0.95, y: -10 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } }
  };

  const timelineSteps = [
    { step: 1, label: 'Draft', description: 'Saved as draft', date: '2025-11-10', completed: true },
    { step: 2, label: 'Submitted', description: 'Proposal submitted', date: '2025-11-15', completed: true },
    { step: 3, label: 'Under Review', description: 'Assigned to panel', date: '2025-11-16', completed: true },
    { step: 4, label: 'Evaluated', description: 'Panel evaluation in progress', date: '-', completed: false },
    { step: 5, label: proposal.status === 'Approved' ? 'Approved' : proposal.status === 'Rejected' ? 'Rejected' : 'Decision Pending', 
      description: proposal.status === 'Approved' ? 'Proposal approved' : proposal.status === 'Rejected' ? 'Proposal rejected' : 'Awaiting final decision', 
      date: '-', completed: proposal.status === 'Approved' || proposal.status === 'Rejected' }
  ];

  return (
    <div className="proposal-status">
      {/* Enhanced Professional Header */}
      <header className="proposal-header widget-card">
        <div className="header-branding">
          <div className="branding-text">
            <h1>Proposal Status Tracker</h1>
            <p className="subtitle">Monitor your FYP proposal's evaluation journey and receive timely updates from the panel.</p>
          </div>
        </div>
        <div className="header-right">
          <div className="welcome-section" onClick={handleAccountClick}>
            <Person className="header-icon" />
          </div>
          <AnimatePresence>
            {showAccountDropdown && (
              <motion.div 
                className="account-dropdown" 
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                <div className="user-info">
                  <h3>{user.name}</h3>
                  <p className="user-id">{user.id}</p>
                  <p className="user-email">{user.email}</p>
                </div>
                <div className="dropdown-section">
                  <motion.button 
                    className="dropdown-item-btn" 
                    onClick={() => { alert('Profile settings'); setShowAccountDropdown(false); }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <PersonOutline className="item-icon" /> Profile
                  </motion.button>
                  <motion.button 
                    className="dropdown-item-btn" 
                    onClick={() => { alert('Change password'); setShowAccountDropdown(false); }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Settings className="item-icon" /> Change Password
                  </motion.button>
                  <motion.button 
                    className="dropdown-item-btn logout-item" 
                    onClick={handleLogout}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Logout className="item-icon" /> Sign Out
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <div className="dashboard-wrapper">
        <aside className={`sidebar ${isSidebarOpen ? 'open' : 'collapsed'}`}>
          <div className="sidebar-brand">
            <h2>Bahria University</h2>
          </div>
          <nav className="sidebar-nav">
            <ul>
              <li>
                <button onClick={goToDashboard}>
                  <DashboardIcon className="nav-icon" />
                  <span className="nav-text">Dashboard</span>
                </button>
              </li>
              <li className="active">
                <button>
                  <DescriptionIcon className="nav-icon" />
                  <span className="nav-text">Proposal Status</span>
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
        <main className="dashboard-main">
          {/* Current Status Badge */}
          <motion.div 
            className="status-badge widget-card"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="badge-content">
              <div className="status-icon" style={{ color: getStatusColor(proposal.status) }}>
                {getStatusIcon(proposal.status)}
              </div>
              <div className="status-details">
                <h2 className="status-title">{proposal.status}</h2>
                <p className="status-date">Updated: {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </motion.div>

          <div className="content-grid">
            {/* Proposal Details Card */}
            <motion.div 
              className="proposal-details widget-card"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="card-header">
                <DescriptionIcon className="card-icon" />
                <h3>Proposal Details</h3>
              </div>
              <div className="details-list">
                <p><strong>Proposal ID:</strong> {proposal.id}</p>
                <p><strong>Title:</strong> {proposal.title}</p>
                <p><strong>Submission Date:</strong> {proposal.submissionDate}</p>
                <p><strong>Evaluation Deadline:</strong> {proposal.deadline}</p>
              </div>
            </motion.div>

            {/* Plagiarism Report Card */}
            <motion.div 
              className="plagiarism-card widget-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="card-header">
                <Warning className="card-icon" />
                <h3>Plagiarism Report</h3>
              </div>
              <div className="plagiarism-content">
                <div className="similarity-meter">
                  <div className="meter-fill" style={{ width: `${proposal.similarityPercentage}%` }}></div>
                </div>
                <p className="similarity-text"><strong>Similarity:</strong> {proposal.similarityPercentage}%</p>
                <p className="similarity-status">Acceptable (below 15% threshold)</p>
                <motion.button 
                  className="action-btn view-report"
                  onClick={handleViewReport}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Visibility /> View Full Report
                </motion.button>
              </div>
            </motion.div>
          </div>

          {/* Status Timeline */}
          <motion.div 
            className="timeline-section widget-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="card-header">
              <Schedule className="card-icon" />
              <h3>Proposal Journey Timeline</h3>
            </div>
            <Timeline position="right">
              {timelineSteps.map((item, index) => (
                <TimelineItem key={item.step}>
                  <TimelineOppositeContent
                    className={`timeline-date ${item.completed ? 'completed' : ''}`}
                    date={item.date}
                  />
                  <TimelineSeparator>
                    <TimelineConnector className={index < timelineSteps.length - 1 ? (item.completed ? 'completed' : '') : ''} />
                    <TimelineDot 
                      variant={item.completed ? "filled" : "outlined"} 
                      className={item.completed ? 'completed' : ''}
                      sx={{ 
                        backgroundColor: item.completed ? getStatusColor(proposal.status) : 'transparent',
                        borderColor: getStatusColor(proposal.status)
                      }}
                    >
                      {item.completed && <CheckCircle fontSize="small" />}
                    </TimelineDot>
                    {index === timelineSteps.length - 1 && <TimelineConnector />}
                  </TimelineSeparator>
                  <TimelineContent className={item.completed ? 'completed' : ''}>
                    <h4>{item.label}</h4>
                    <p>{item.description}</p>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </Timeline>
          </motion.div>

          <div className="content-grid">
            {/* Panel Members List */}
            <motion.div 
              className="panel-members widget-card"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <div className="card-header">
                <Person className="card-icon" />
                <h3>Panel Members</h3>
              </div>
              <ul className="members-list">
                {proposal.panelMembers.map((member, index) => (
                  <li key={index} className={`member-item ${member.status.toLowerCase().replace(' ', '-')}`}>
                    <div className="member-info">
                      <strong>{member.name}</strong>
                      <span className="member-role">{member.role}</span>
                    </div>
                    <span className={`member-status ${member.status.toLowerCase().replace(' ', '-')}`}>
                      {member.status}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Evaluation Scores Table (if evaluated) */}
            {proposal.status === 'Evaluated' || proposal.status === 'Approved' || proposal.status === 'Rejected' ? (
              <motion.div 
                className="scores-table widget-card"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
              >
                <div className="card-header">
                  <InfoIcon className="card-icon" />
                  <h3>Evaluation Scores</h3>
                </div>
                <table className="scores-table">
                  <thead>
                    <tr>
                      <th>Criteria</th>
                      <th>Score</th>
                      <th>Max</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {proposal.scores.map((score, index) => (
                      <tr key={index}>
                        <td>{score.criteria}</td>
                        <td>{score.score}</td>
                        <td>/ {score.max}</td>
                        <td>{((score.score / score.max) * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="average-score">
                  <strong>Average: {proposal.scores.reduce((acc, s) => acc + s.score, 0) / proposal.scores.length.toFixed(1)} / 10</strong>
                </div>
              </motion.div>
            ) : null}
          </div>

          {/* Comments Section */}
          <motion.div 
            className="comments-section widget-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="card-header">
              <DescriptionIcon className="card-icon" />
              <h3>Faculty Feedback & Comments</h3>
            </div>
            <div className="comments-list">
              {proposal.comments.map((comment, index) => (
                <div key={index} className="comment-item">
                  <div className="comment-header">
                    <strong>{comment.author}</strong>
                    <span className="comment-date">{comment.date}</span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div 
            className="action-buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            <motion.button 
              className="action-btn download"
              onClick={handleDownloadPDF}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CloudDownload /> Download Proposal PDF
            </motion.button>
            {proposal.requiresRevision && (
              <motion.button 
                className="action-btn revision"
                onClick={handleSubmitRevision}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Edit /> Submit Revision
              </motion.button>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default ProposalStatus;