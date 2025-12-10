import {
  AccessTime,
  BarChart,
  Book,
  CalendarToday,
  CheckCircle,
  Dashboard,
  Description,
  Event,
  EventAvailable,
  Gavel,
  Logout,
  Menu,
  PersonOutline,
  Place,
  Settings,
  Timeline as TimelineIcon,
  Upload
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import defenseEvaluationService from '../../services/defenseEvaluationService';
import defenseService from '../../services/defenseService';
import documentService from '../../services/documentService';
import './StudentDefense.css';

const StudentDefense = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [defenses, setDefenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDefense, setSelectedDefense] = useState(null);
  const [uploadingPresentation, setUploadingPresentation] = useState(false);

  // Removed mock data - will fetch from API
  const [mockDefenses] = useState([
    {
      defense_id: 1,
      proposal_id: 1,
      defense_type: 'proposal',
      defense_date: '2024-12-20T14:00:00',
      defense_time: '14:00:00',
      location: 'Room D-205, CS Department',
      duration_minutes: 60,
      status: 'scheduled',
      result: null,
      average_score: null,
      weight_percentage: null,
      scheduled_by: 1,
      created_at: '2024-12-01T10:00:00',
      updated_at: '2024-12-01T10:00:00',
      panel_members: [
        {
          panel_member_id: 1,
          faculty_id: 1,
          faculty_name: 'Dr. Ayesha Khan',
          role: 'chair',
          invitation_status: 'accepted',
          invited_at: '2024-12-01T10:00:00',
          responded_at: '2024-12-01T15:00:00'
        },
        {
          panel_member_id: 2,
          faculty_id: 2,
          faculty_name: 'Dr. Bilal Hassan',
          role: 'member',
          invitation_status: 'accepted',
          invited_at: '2024-12-01T10:00:00',
          responded_at: '2024-12-01T16:00:00'
        },
        {
          panel_member_id: 3,
          faculty_id: 3,
          faculty_name: 'Dr. Fatima Ali',
          role: 'member',
          invitation_status: 'pending',
          invited_at: '2024-12-01T10:00:00',
          responded_at: null
        }
      ],
      evaluations: []
    },
    {
      defense_id: 2,
      proposal_id: 1,
      defense_type: 'initial',
      defense_date: '2025-01-15T10:00:00',
      defense_time: '10:00:00',
      location: 'Room A-101, CS Department',
      duration_minutes: 45,
      status: 'completed',
      result: 'pass',
      average_score: 85.67,
      weight_percentage: 30.0,
      scheduled_by: 1,
      created_at: '2024-12-10T10:00:00',
      updated_at: '2025-01-15T11:00:00',
      panel_members: [
        {
          panel_member_id: 4,
          faculty_id: 1,
          faculty_name: 'Dr. Ayesha Khan',
          role: 'chair',
          invitation_status: 'accepted',
          invited_at: '2024-12-10T10:00:00',
          responded_at: '2024-12-10T14:00:00'
        },
        {
          panel_member_id: 5,
          faculty_id: 2,
          faculty_name: 'Dr. Bilal Hassan',
          role: 'member',
          invitation_status: 'accepted',
          invited_at: '2024-12-10T10:00:00',
          responded_at: '2024-12-10T15:00:00'
        }
      ],
      evaluations: [
        {
          evaluation_id: 1,
          evaluator_id: 1,
          evaluator_name: 'Dr. Ayesha Khan',
          presentation_quality: 22,
          problem_understanding: 18,
          solution_approach: 22,
          technical_knowledge: 13,
          qa_performance: 13,
          total_score: 88,
          comments: 'Excellent presentation with clear problem definition.',
          recommendation: 'pass',
          evaluated_at: '2025-01-15T10:45:00'
        },
        {
          evaluation_id: 2,
          evaluator_id: 2,
          evaluator_name: 'Dr. Bilal Hassan',
          presentation_quality: 21,
          problem_understanding: 17,
          solution_approach: 21,
          technical_knowledge: 12,
          qa_performance: 12,
          total_score: 83,
          comments: 'Good presentation. Solution approach is well thought out.',
          recommendation: 'pass',
          evaluated_at: '2025-01-15T10:50:00'
        }
      ]
    }
  ]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);

      // Fetch defenses for student's group
      if (userData.group_id) {
        fetchDefenses(userData.group_id);
      } else {
        setIsLoading(false);
      }
    }

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchDefenses = async (groupId) => {
    try {
      setIsLoading(true);
      const response = await defenseService.getGroupDefenses(groupId);

      if (response.success) {
        setDefenses(response.defenses || []);
      } else {
        console.error('Failed to fetch defenses:', response.error);
        setDefenses([]);
      }
    } catch (error) {
      console.error('Error fetching defenses:', error);
      setDefenses([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleUploadPresentation = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setUploadingPresentation(true);

      // Get group_id from user object or defense data
      const storedUser = localStorage.getItem('user');
      let groupId = null;

      if (storedUser) {
        const userData = JSON.parse(storedUser);
        groupId = userData.group_id;
      }

      // If not in user object, try to get from defense proposal
      if (!groupId && selectedDefense?.proposal?.group_id) {
        groupId = selectedDefense.proposal.group_id;
      }

      if (!groupId) {
        alert('Group ID not found. Please make sure you are part of a group.');
        return;
      }

      // Upload file as document
      const uploadResponse = await documentService.uploadDocument(
        file,
        'presentation',
        groupId
      );

      if (uploadResponse.success) {
        // Submit presentation to defense
        const submitResponse = await defenseEvaluationService.submitPresentation(
          selectedDefense.defense_id,
          uploadResponse.document.document_id
        );

        if (submitResponse.success) {
          alert('Presentation submitted successfully!');
          setShowUploadModal(false);
          fetchDefenses(); // Refresh defense data
        } else {
          alert(submitResponse.error || 'Failed to submit presentation');
        }
      } else {
        alert(uploadResponse.error || 'Failed to upload file');
      }
    } catch (error) {
      console.error('Error uploading presentation:', error);
      const errorMsg = error.response?.data?.error || 'Failed to upload presentation. Please try again.';
      alert(errorMsg);
    } finally {
      setUploadingPresentation(false);
    }
  };

  const canSubmitPresentation = (defense) => {
    // Check if all panel members accepted
    const allAccepted = defense.panel_members?.every(
      pm => pm.invitation_status === 'accepted'
    );
    // Check if not already submitted
    const notSubmitted = !defense.presentation_file_id;
    // Check if defense is scheduled
    const isScheduled = defense.status === 'scheduled';

    return allAccepted && notSubmitted && isScheduled;
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: '#3B82F6',
      completed: '#10B981',
      cancelled: '#EF4444',
      rescheduled: '#F59E0B'
    };
    return colors[status] || '#6B7280';
  };

  const getResultColor = (result) => {
    const colors = {
      pass: '#10B981',
      fail: '#EF4444',
      conditional_pass: '#F59E0B'
    };
    return colors[result] || '#6B7280';
  };

  const upcomingDefense = defenses.find(d => d.status === 'scheduled');
  const completedDefenses = defenses.filter(d => d.status === 'completed');

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading defenses...</p>
      </div>
    );
  }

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
          <button className="nav-item" onClick={() => navigate('/student/proposal/status')}>
            <TimelineIcon /> <span>Proposal Status</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/logbook')}>
            <Book /> <span>Logbook</span>
          </button>
          <button className="nav-item active" onClick={() => navigate('/student/defense')}>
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
          <h2>Defense Schedule</h2>
          <p>View and manage your defense sessions</p>
        </div>

        {/* Stats Cards */}
        <div className="defense-stats">
          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="stat-icon" style={{ background: '#3B82F6' }}>
              <Gavel />
            </div>
            <div className="stat-content">
              <h3>Total Defenses</h3>
              <div className="stat-value">{defenses.length}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: '#10B981' }}>
              <CheckCircle />
            </div>
            <div className="stat-content">
              <h3>Completed</h3>
              <div className="stat-value">{completedDefenses.length}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: '#F59E0B' }}>
              <CalendarToday />
            </div>
            <div className="stat-content">
              <h3>Upcoming</h3>
              <div className="stat-value">{upcomingDefense ? 1 : 0}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: '#8B5CF6' }}>
              <BarChart />
            </div>
            <div className="stat-content">
              <h3>Average Score</h3>
              <div className="stat-value">
                {completedDefenses.length > 0
                  ? (completedDefenses.reduce((sum, d) => sum + (d.average_score || 0), 0) / completedDefenses.length).toFixed(1)
                  : 'N/A'}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Upcoming Defense */}
        {upcomingDefense && (
          <motion.div
            className="upcoming-defense-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="card-header-defense">
              <EventAvailable className="card-icon" />
              <h3>Upcoming Defense</h3>
              <span className="defense-type-badge" style={{ background: '#3B82F6' }}>
                {upcomingDefense.defense_type.toUpperCase()}
              </span>
            </div>

            <div className="defense-details-grid">
              <div className="detail-item">
                <CalendarToday className="detail-icon" />
                <div>
                  <span className="detail-label">Date</span>
                  <span className="detail-value">{new Date(upcomingDefense.defense_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>

              <div className="detail-item">
                <AccessTime className="detail-icon" />
                <div>
                  <span className="detail-label">Time</span>
                  <span className="detail-value">{upcomingDefense.defense_time} ({upcomingDefense.duration_minutes} minutes)</span>
                </div>
              </div>

              <div className="detail-item">
                <Place className="detail-icon" />
                <div>
                  <span className="detail-label">Location</span>
                  <span className="detail-value">{upcomingDefense.location}</span>
                </div>
              </div>

              <div className="detail-item">
                <CheckCircle className="detail-icon" />
                <div>
                  <span className="detail-label">Status</span>
                  <span className="detail-value" style={{ color: getStatusColor(upcomingDefense.status) }}>
                    {upcomingDefense.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Panel Members */}
            <div className="panel-section">
              <h4>Panel Members</h4>
              <div className="panel-grid">
                {upcomingDefense.panel_members && upcomingDefense.panel_members.length > 0 ? (
                  upcomingDefense.panel_members.map((member) => (
                    <div key={member.panel_member_id} className="panel-member-card">
                      <div className="panel-member-avatar">
                        <PersonOutline />
                      </div>
                      <div className="panel-member-info">
                        <h5>{member.faculty_name}</h5>
                        <span className="panel-role-badge">{member.role.toUpperCase()}</span>
                        <span className={`invitation-status ${member.invitation_status}`}>
                          {member.invitation_status === 'accepted' ? '✓ Accepted' : '⏳ Pending'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-data-message">Panel members not yet assigned</p>
                )}
              </div>
            </div>

            {/* Presentation Upload Section */}
            <div className="presentation-section">
              {upcomingDefense.presentation_file_id ? (
                <div className="presentation-submitted">
                  <CheckCircle style={{ color: '#10B981', fontSize: 32 }} />
                  <div>
                    <h4>Presentation Submitted</h4>
                    <p>Submitted on {new Date(upcomingDefense.presentation_submitted_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ) : canSubmitPresentation(upcomingDefense) ? (
                <div className="presentation-upload">
                  <Upload style={{ fontSize: 32, color: '#667eea' }} />
                  <h4>Upload Presentation</h4>
                  <p>All panel members have accepted. You can now upload your presentation.</p>
                  <button
                    className="btn-upload-presentation"
                    onClick={() => {
                      setSelectedDefense(upcomingDefense);
                      setShowUploadModal(true);
                    }}
                  >
                    <Upload /> Upload Presentation
                  </button>
                </div>
              ) : (
                <div className="presentation-pending">
                  <p>Presentation upload will be available once all panel members accept the invitation.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="modal-overlay" onClick={() => !uploadingPresentation && setShowUploadModal(false)}>
            <motion.div
              className="modal-content"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <h3>Upload Defense Presentation</h3>
              <p>Upload your presentation file (PPT, PPTX, PDF)</p>
              <input
                type="file"
                accept=".ppt,.pptx,.pdf"
                onChange={handleUploadPresentation}
                disabled={uploadingPresentation}
              />
              {uploadingPresentation && <p>Uploading presentation, please wait...</p>}
              <button onClick={() => setShowUploadModal(false)} disabled={uploadingPresentation}>
                Cancel
              </button>
            </motion.div>
          </div>
        )}

        {/* Defense History */}
        <div className="defense-history">
          <h3>Defense History</h3>
          {completedDefenses.map((defense, index) => (
            <motion.div
              key={defense.defense_id}
              className="defense-history-card"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="history-header">
                <div className="history-title">
                  <Gavel className="history-icon" />
                  <div>
                    <h4>{defense.defense_type.toUpperCase()} Defense</h4>
                    <span className="history-date">{new Date(defense.defense_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>
                <div className="history-result">
                  <span className="result-badge" style={{ background: getResultColor(defense.result) }}>
                    {defense.result?.toUpperCase()}
                  </span>
                  <span className="score-badge">{defense.average_score}/100</span>
                </div>
              </div>

              <div className="history-meta">
                <div className="meta-item">
                  <Place />
                  <span>{defense.location}</span>
                </div>
                <div className="meta-item">
                  <AccessTime />
                  <span>{defense.duration_minutes} minutes</span>
                </div>
                {defense.weight_percentage && (
                  <div className="meta-item">
                    <BarChart />
                    <span>Weight: {defense.weight_percentage}%</span>
                  </div>
                )}
              </div>

              {/* Evaluations */}
              {defense.evaluations && defense.evaluations.length > 0 && (
                <div className="evaluations-section">
                  <h5>Evaluation Breakdown</h5>
                  {defense.evaluations.map((evaluation) => (
                    <div key={evaluation.evaluation_id} className="evaluation-card">
                      <div className="evaluation-header">
                        <strong>{evaluation.evaluator_name}</strong>
                        <span className="evaluation-score">{evaluation.total_score}/100</span>
                      </div>
                      <div className="evaluation-scores">
                        <div className="score-row">
                          <span>Presentation Quality</span>
                          <span>{evaluation.presentation_quality}/25</span>
                        </div>
                        <div className="score-row">
                          <span>Problem Understanding</span>
                          <span>{evaluation.problem_understanding}/20</span>
                        </div>
                        <div className="score-row">
                          <span>Solution Approach</span>
                          <span>{evaluation.solution_approach}/25</span>
                        </div>
                        <div className="score-row">
                          <span>Technical Knowledge</span>
                          <span>{evaluation.technical_knowledge}/15</span>
                        </div>
                        <div className="score-row">
                          <span>Q&A Performance</span>
                          <span>{evaluation.qa_performance}/15</span>
                        </div>
                      </div>
                      {evaluation.comments && (
                        <div className="evaluation-comments">
                          <strong>Comments:</strong>
                          <p>{evaluation.comments}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {defenses.length === 0 && (
          <div className="no-defenses">
            <Gavel style={{ fontSize: 64, color: '#CBD5E1' }} />
            <h3>No defenses scheduled</h3>
            <p>Your defense sessions will appear here once scheduled</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentDefense;
