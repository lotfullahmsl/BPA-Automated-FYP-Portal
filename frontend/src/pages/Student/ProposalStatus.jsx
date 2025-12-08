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
import evaluationService from '../../services/evaluationService';
import proposalService from '../../services/proposalService';
import './ProposalStatus.css';

const ProposalStatus = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [proposal, setProposal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);

      // Check if user has group_id
      if (!userData.group_id) {
        setError('You are not part of a group yet. Please form a group first.');
        setIsLoading(false);
        return;
      }

      // Fetch proposal data
      fetchProposalData(userData.group_id);
    } else {
      setError('User not found. Please login again.');
      setIsLoading(false);
    }

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchProposalData = async (groupId) => {
    try {
      setIsLoading(true);

      // Validate groupId
      if (!groupId || groupId === 'undefined' || groupId === 'null') {
        setError('Invalid group ID. Please ensure you are part of a group.');
        setIsLoading(false);
        return;
      }

      const response = await proposalService.getGroupProposal(groupId);

      if (response.success) {
        let proposalData = response.proposal;

        // Fetch documents to get plagiarism report
        const docsResponse = await proposalService.getGroupDocuments(groupId, 'proposal');
        if (docsResponse.success && docsResponse.documents.length > 0) {
          const doc = docsResponse.documents[0];
          if (doc.plagiarism_report) {
            proposalData = {
              ...proposalData,
              plagiarism_score: doc.plagiarism_report.similarity_score,
              plagiarism_status: doc.plagiarism_report.status
            };
          }
        }

        // Fetch evaluations for this proposal
        try {
          const evalResponse = await evaluationService.getProposalEvaluations(proposalData.proposal_id);
          console.log('📊 Evaluation Response:', evalResponse);
          if (evalResponse.success) {
            console.log('✅ Evaluations:', evalResponse.evaluations);
            console.log('📈 Average Score:', evalResponse.average_score);
            proposalData = {
              ...proposalData,
              evaluations: evalResponse.evaluations || [],
              average_score: evalResponse.average_score
            };
          }
        } catch (evalErr) {
          console.log('No evaluations yet:', evalErr);
          proposalData = {
            ...proposalData,
            evaluations: [],
            average_score: null
          };
        }

        setProposal(proposalData);
      } else {
        setError(response.error || 'No proposal found');
      }
    } catch (err) {
      console.error('Error fetching proposal:', err);
      setError('Failed to load proposal data');
    } finally {
      setIsLoading(false);
    }
  };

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

  // Loading state
  if (isLoading) {
    return (
      <div className="proposal-status-page">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <div style={{ textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
            <p>Loading proposal data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    const isGroupError = error.includes('group') || error.includes('Group');

    return (
      <div className="proposal-status-page">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
          <Warning style={{ fontSize: 64, color: '#EF4444', marginBottom: 20 }} />
          <h2>{isGroupError ? 'No Group Found' : 'No Proposal Found'}</h2>
          <p style={{ textAlign: 'center', maxWidth: '500px', marginBottom: 20 }}>{error}</p>
          {isGroupError ? (
            <>
              <button
                onClick={() => navigate('/student/partner-matching')}
                style={{ marginTop: 10, padding: '10px 20px', background: '#1E3A8A', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                Find Partner
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  navigate('/login');
                }}
                style={{ marginTop: 10, padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                Re-login to Refresh Data
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/student/proposal/submit')}
              style={{ marginTop: 20, padding: '10px 20px', background: '#1E3A8A', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              Submit Proposal
            </button>
          )}
        </div>
      </div>
    );
  }

  // No proposal state
  if (!proposal) {
    return (
      <div className="proposal-status-page">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column' }}>
          <Description style={{ fontSize: 64, color: '#6c757d', marginBottom: 20 }} />
          <h2>No Proposal Submitted</h2>
          <p>You haven't submitted a proposal yet.</p>
          <button
            onClick={() => navigate('/student/proposal/submit')}
            style={{ marginTop: 20, padding: '10px 20px', background: '#1E3A8A', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            Submit Proposal
          </button>
        </div>
      </div>
    );
  }

  // Proposal-dependent variables (only calculated when proposal exists)
  const statusInfo = getStatusInfo(proposal.status);

  // Get evaluations and comments from proposal data
  const evaluations = proposal.evaluations || [];
  const comments = proposal.comments || [];

  // Transform evaluations to match expected format
  const transformedEvaluations = evaluations.map(e => {
    console.log('📝 Raw evaluation object:', e);
    console.log('   total_score value:', e.total_score, 'type:', typeof e.total_score);
    return {
      evaluator_name: e.evaluator?.name || 'Panel Member',
      evaluator_role: e.evaluator?.designation || 'Evaluator',
      status: e.evaluated_at ? 'completed' : 'pending',
      evaluated_at: e.evaluated_at,
      problem_clarity_score: e.problem_clarity_score || 0,
      objectives_clarity_score: e.objectives_clarity_score || 0,
      methodology_soundness_score: e.methodology_soundness_score || 0,
      innovation_feasibility_score: e.innovation_feasibility_score || 0,
      literature_review_score: e.literature_review_score || 0,
      presentation_quality_score: e.presentation_quality_score || 0,
      total_score: e.total_score || 0,
      recommendation: e.recommendation || 'pending',
      comments: e.comments || ''
    };
  });

  const timelineSteps = [
    {
      label: 'Draft',
      status: 'completed',
      date: proposal.created_at ? new Date(proposal.created_at).toLocaleDateString() : '-'
    },
    {
      label: 'Submitted',
      status: proposal.status !== 'draft' ? 'completed' : 'pending',
      date: proposal.submission_date
        ? new Date(proposal.submission_date).toLocaleDateString()
        : proposal.created_at
          ? new Date(proposal.created_at).toLocaleDateString()
          : '-'
    },
    {
      label: 'Under Review',
      status: (proposal.status === 'under_review' || proposal.status === 'approved' || proposal.status === 'rejected') || (transformedEvaluations.length > 0) ? 'completed' : 'pending',
      date: transformedEvaluations.length > 0
        ? new Date(Math.min(...transformedEvaluations.map(e => e.evaluated_at ? new Date(e.evaluated_at) : new Date()))).toLocaleDateString()
        : '-'
    },
    {
      label: 'Evaluated',
      status: transformedEvaluations.some(e => e.status === 'completed') ? 'completed' : 'pending',
      date: transformedEvaluations.some(e => e.evaluated_at)
        ? new Date(transformedEvaluations.find(e => e.evaluated_at)?.evaluated_at).toLocaleDateString()
        : '-'
    },
    {
      label: proposal.status === 'approved' ? 'Approved' : proposal.status === 'rejected' ? 'Rejected' : 'Decision Pending',
      status: proposal.status === 'approved' || proposal.status === 'rejected' ? 'completed' : 'pending',
      date: (proposal.status === 'approved' || proposal.status === 'rejected') && proposal.approval_date
        ? new Date(proposal.approval_date).toLocaleDateString()
        : '-'
    }
  ];

  const completedEvaluations = transformedEvaluations.filter(e => e.status === 'completed');
  const averageScore = proposal.average_score || (completedEvaluations.length > 0
    ? (completedEvaluations.reduce((sum, e) => sum + (e.total_score || 0), 0) / completedEvaluations.length).toFixed(1)
    : 'N/A');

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
              <span className="value">
                {proposal.submission_date
                  ? new Date(proposal.submission_date).toLocaleDateString()
                  : proposal.created_at
                    ? new Date(proposal.created_at).toLocaleDateString()
                    : 'Not submitted'}
              </span>
            </div>
            <div className="detail-row">
              <span className="label">Deadline:</span>
              <span className="value">
                {proposal.deadline
                  ? new Date(proposal.deadline).toLocaleDateString()
                  : 'Not set'}
              </span>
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
              {transformedEvaluations.length > 0 ? (
                transformedEvaluations.map((evaluator, index) => (
                  <div key={index} className="panel-member">
                    <div className="member-info">
                      <h4>{evaluator.evaluator_name}</h4>
                      <span className="member-role">{evaluator.evaluator_role}</span>
                    </div>
                    <span className={`member-status ${evaluator.status}`}>
                      {evaluator.status === 'completed' ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
                  <p>Panel members will be assigned soon</p>
                </div>
              )}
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
            {comments.length > 0 ? (
              comments.map((comment, index) => (
                <div key={index} className="comment-item">
                  <div className="comment-header">
                    <strong>{comment.user_name}</strong>
                    <span className="comment-date">{new Date(comment.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="comment-text">{comment.comment_text}</p>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: '#6c757d' }}>
                <p>No feedback yet</p>
              </div>
            )}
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
