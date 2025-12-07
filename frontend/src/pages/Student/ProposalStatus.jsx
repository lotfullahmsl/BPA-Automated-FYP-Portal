import {
  AccessTime,
  BarChart, Book,
  CheckCircle, Close, CloudDownload, Dashboard, Description,
  Edit, Event, Logout, Menu, Notifications, PersonOutline, Settings,
  Timeline as TimelineIcon, Visibility, Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './ProposalStatus.css';

const ProposalStatus = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Mock proposal data - will be replaced with API call
  const [proposal] = useState({
    proposal_id: 1,
    title: 'AI-Powered Disease Diagnosis System',
    domain: 'Artificial Intelligence',
    status: 'under_review',
    submission_date: '2024-11-15T10:30:00',
    deadline: '2024-12-15',
    revision_count: 0,
    keywords: ['AI', 'Healthcare', 'Machine Learning', 'Diagnosis'],
    technologies: ['Python', 'TensorFlow', 'React', 'Flask'],
    plagiarism_score: 8.5,
    evaluations: [
      {
        evaluator_name: 'Dr. Ayesha Khan',
        evaluator_role: 'Panel Member',
        status: 'completed',
        problem_clarity_score: 18,
        objectives_clarity_score: 14,
        methodology_soundness_score: 22,
        innovation_feasibility_score: 18,
        literature_review_score: 9,
        presentation_quality_score: 9,
        total_score: 90,
        recommendation: 'approve',
        comments: 'Excellent proposal with clear objectives and sound methodology.',
        evaluated_at: '2024-11-20T14:30:00'
      },
      {
        evaluator_name: 'Dr. Bilal Ahmed',
        evaluator_role: 'Panel Member',
        status: 'pending',
        total_score: null
      },
      {
        evaluator_name: 'Dr. Fatima Ali',
        evaluator_role: 'Panel Member',
        status: 'pending',
        total_score: null
      }
    ],
    comments: [
      {
        user_name: 'Dr. Ayesha Khan',
        comment_text: 'Strong methodology section. Consider expanding the literature review.',
        created_at: '2024-11-20T14:30:00'
      },
      {
        user_name: 'System',
        comment_text: 'Plagiarism check completed. Similarity score: 8.5%',
        created_at: '2024-11-15T10:35:00'
      }
    ]
  });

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

  const getStatusInfo = (status) => {
    const statusMap = {
      draft: { label: 'Draft', color: '#6c757d', icon: <Description /> },
      submitted: { label: 'Submitted', color: '#3B82F6', icon: <CheckCircle /> },
      under_review: { label: 'Under Review', color: '#ffc107', icon: <TimelineIcon /> },
      approved: { label: 'Approved', color: '#10b981', icon: <CheckCircle /> },
      rejected: { label: 'Rejected', color: '#ef4444', icon: <Close /> },
      revision_required: { label: 'Revision Required', color: '#f59e0b', icon: <Edit /> }
    };
    return statusMap[status] || statusMap.draft;
  };

  const statusInfo = getStatusInfo(proposal.status);

  const timelineSteps = [
    { label: 'Draft', status: 'completed', date: '2024-11-10' },
    { label: 'Submitted', status: 'completed', date: proposal.submission_date?.split('T')[0] },
    { label: 'Under Review', status: proposal.status === 'under_review' || proposal.status === 'approved' || proposal.status === 'rejected' ? 'completed' : 'pending', date: '2024-11-16' },
    { label: 'Evaluated', status: proposal.evaluations.every(e => e.status === 'completed') ? 'completed' : 'pending', date: proposal.evaluations.some(e => e.evaluated_at) ? proposal.evaluations.find(e => e.evaluated_at)?.evaluated_at.split('T')[0] : '-' },
    { label: proposal.status === 'approved' ? 'Approved' : proposal.status === 'rejected' ? 'Rejected' : 'Decision Pending', status: proposal.status === 'approved' || proposal.status === 'rejected' ? 'completed' : 'pending', date: proposal.status === 'approved' || proposal.status === 'rejected' ? '2024-11-25' : '-' }
  ];

  const completedEvaluations = proposal.evaluations.filter(e => e.status === 'completed');
  const averageScore = completedEvaluations.length > 0
    ? (completedEvaluations.reduce((sum, e) => sum + (e.total_score || 0), 0) / completedEvaluations.length).toFixed(1)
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
            <Description /> <span>Submit Proposal</span>
          </button>
          <button className="nav-item active" onClick={() => navigate('/student/proposal/status')}>
            <TimelineIcon /> <span>Proposal Status</span>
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
        </nav>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="status-main">
        <div className="status-header">
          <h2>Proposal Status Tracker</h2>
          <p>Monitor your proposal evaluation and approval progress</p>
        </div>

        {/* Current Status Badge */}
        <motion.div
          className="current-status-card"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="status-badge" style={{ backgroundColor: statusInfo.color }}>
            {statusInfo.icon}
            <span>{statusInfo.label}</span>
          </div>
          <div className="status-meta">
            <span>Last Updated: {new Date().toLocaleDateString()}</span>
          </div>
        </motion.div>

        {/* Proposal Details & Plagiarism */}
        <div className="info-grid">
          <motion.div
            className="info-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="card-header">
              <Description className="card-icon" />
              <h3>Proposal Details</h3>
            </div>
            <div className="detail-row">
              <span className="label">Proposal ID:</span>
              <span className="value">PROP-{proposal.proposal_id}</span>
            </div>
            <div className="detail-row">
              <span className="label">Title:</span>
              <span className="value">{proposal.title}</span>
            </div>
            <div className="detail-row">
              <span className="label">Domain:</span>
              <span className="value">{proposal.domain}</span>
            </div>
            <div className="detail-row">
              <span className="label">Submission Date:</span>
              <span className="value">{new Date(proposal.submission_date).toLocaleDateString()}</span>
            </div>
            <div className="detail-row">
              <span className="label">Deadline:</span>
              <span className="value">{new Date(proposal.deadline).toLocaleDateString()}</span>
            </div>
            <div className="detail-row">
              <span className="label">Revisions:</span>
              <span className="value">{proposal.revision_count}</span>
            </div>
          </motion.div>

          <motion.div
            className="info-card plagiarism-card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="card-header">
              <Warning className="card-icon" />
              <h3>Plagiarism Report</h3>
            </div>
            <div className="plagiarism-score">
              <div className="score-circle" style={{ background: `conic-gradient(${proposal.plagiarism_score < 15 ? '#10b981' : '#ef4444'} ${proposal.plagiarism_score * 3.6}deg, #e9ecef 0deg)` }}>
                <div className="score-inner">
                  <span className="score-value">{proposal.plagiarism_score}%</span>
                </div>
              </div>
              <p className="score-status" style={{ color: proposal.plagiarism_score < 15 ? '#10b981' : '#ef4444' }}>
                {proposal.plagiarism_score < 15 ? 'Acceptable' : 'High Similarity'}
              </p>
              <p className="score-threshold">Threshold: 15%</p>
            </div>
            <button className="btn-view-report" onClick={() => alert('View full plagiarism report')}>
              <Visibility /> View Full Report
            </button>
          </motion.div>
        </div>

        {/* Timeline */}
        <motion.div
          className="timeline-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="card-header">
            <TimelineIcon className="card-icon" />
            <h3>Proposal Journey</h3>
          </div>
          <div className="timeline">
            {timelineSteps.map((step, index) => (
              <div key={index} className={`timeline-step ${step.status}`}>
                <div className="step-marker">
                  {step.status === 'completed' ? <CheckCircle /> : <div className="step-dot" />}
                </div>
                {index < timelineSteps.length - 1 && <div className="step-line" />}
                <div className="step-content">
                  <h4>{step.label}</h4>
                  <span className="step-date">{step.date}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Panel Members & Evaluations */}
        <div className="evaluation-grid">
          <motion.div
            className="panel-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="card-header">
              <PersonOutline className="card-icon" />
              <h3>Panel Members</h3>
            </div>
            <div className="panel-list">
              {proposal.evaluations.map((evaluator, index) => (
                <div key={index} className="panel-member">
                  <div className="member-info">
                    <h4>{evaluator.evaluator_name}</h4>
                    <span className="member-role">{evaluator.evaluator_role}</span>
                  </div>
                  <span className={`member-status ${evaluator.status}`}>
                    {evaluator.status === 'completed' ? 'Completed' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {completedEvaluations.length > 0 && (
            <motion.div
              className="scores-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="card-header">
                <BarChart className="card-icon" />
                <h3>Evaluation Scores</h3>
              </div>
              {completedEvaluations.map((evaluation, index) => (
                <div key={index} className="evaluation-section">
                  <h4 className="evaluator-name">{evaluation.evaluator_name}</h4>
                  <div className="score-breakdown">
                    <div className="score-item">
                      <span>Problem Clarity</span>
                      <span>{evaluation.problem_clarity_score}/20</span>
                    </div>
                    <div className="score-item">
                      <span>Objectives Clarity</span>
                      <span>{evaluation.objectives_clarity_score}/15</span>
                    </div>
                    <div className="score-item">
                      <span>Methodology</span>
                      <span>{evaluation.methodology_soundness_score}/25</span>
                    </div>
                    <div className="score-item">
                      <span>Innovation</span>
                      <span>{evaluation.innovation_feasibility_score}/20</span>
                    </div>
                    <div className="score-item">
                      <span>Literature Review</span>
                      <span>{evaluation.literature_review_score}/10</span>
                    </div>
                    <div className="score-item">
                      <span>Presentation</span>
                      <span>{evaluation.presentation_quality_score}/10</span>
                    </div>
                  </div>
                  <div className="total-score">
                    <strong>Total Score: {evaluation.total_score}/100</strong>
                    <span className={`recommendation ${evaluation.recommendation}`}>
                      {evaluation.recommendation === 'approve' ? 'Approved' : evaluation.recommendation === 'reject' ? 'Rejected' : 'Revision Required'}
                    </span>
                  </div>
                </div>
              ))}
              <div className="average-score">
                Average Score: <strong>{averageScore}/100</strong>
              </div>
            </motion.div>
          )}
        </div>

        {/* Comments Section */}
        <motion.div
          className="comments-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="card-header">
            <Description className="card-icon" />
            <h3>Faculty Feedback</h3>
          </div>
          <div className="comments-list">
            {proposal.comments.map((comment, index) => (
              <div key={index} className="comment-item">
                <div className="comment-header">
                  <strong>{comment.user_name}</strong>
                  <span className="comment-date">{new Date(comment.created_at).toLocaleDateString()}</span>
                </div>
                <p className="comment-text">{comment.comment_text}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="btn-action primary" onClick={() => alert('Download PDF')}>
            <CloudDownload /> Download Proposal
          </button>
          {proposal.status === 'revision_required' && (
            <button className="btn-action warning" onClick={() => navigate('/student/proposal/submit')}>
              <Edit /> Submit Revision
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProposalStatus;
