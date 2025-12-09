import {
  AccessTime,
  Add,
  Assignment,
  BarChart,
  Book,
  CheckCircle,
  CloudUpload,
  Dashboard,
  Description,
  Event,
  Flag,
  Logout,
  Menu,
  PersonOutline,
  Schedule,
  Settings,
  Star,
  TrendingUp,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import milestoneService from '../../services/milestoneService';
import progressService from '../../services/progressService';
import './StudentDashboard.css';
import './StudentProgress.css';

const StudentProgress = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [milestones, setMilestones] = useState([]);
  const [progressReports, setProgressReports] = useState([]);
  const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);
  const [showAddReportModal, setShowAddReportModal] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    description: '',
    deadline: '',
    deliverables: ''
  });
  const [reportForm, setReportForm] = useState({
    report_period_start: '',
    report_period_end: '',
    work_completed: '',
    challenges_faced: '',
    next_steps: '',
    hours_spent: 0
  });

  // OLD MOCK DATA REMOVED - Now using real API data
  const [oldMilestones] = useState([
    {
      milestone_id: 1,
      group_id: 1,
      title: 'Requirements Analysis',
      description: 'Complete system requirements documentation',
      deadline: '2024-12-15T23:59:59',
      status: 'completed',
      created_by: 1,
      created_at: '2024-11-01T10:00:00',
      completed_at: '2024-12-10T15:30:00',
      approved_by: 1,
      approved_at: '2024-12-11T09:00:00',
      deliverables: 'Requirements document, Use case diagrams',
      submission_notes: 'All requirements documented and reviewed',
      supervisor_feedback: 'Excellent work! Very comprehensive requirements.'
    },
    {
      milestone_id: 2,
      group_id: 1,
      title: 'System Design',
      description: 'Create system architecture and design documents',
      deadline: '2024-12-25T23:59:59',
      status: 'in_progress',
      created_by: 1,
      created_at: '2024-12-01T10:00:00',
      completed_at: null,
      approved_by: null,
      approved_at: null,
      deliverables: 'Architecture diagrams, Database schema, UI mockups',
      submission_notes: null,
      supervisor_feedback: null
    },
    {
      milestone_id: 3,
      group_id: 1,
      title: 'Implementation Phase 1',
      description: 'Implement core functionality',
      deadline: '2025-01-15T23:59:59',
      status: 'pending',
      created_by: 1,
      created_at: '2024-12-01T10:00:00',
      completed_at: null,
      approved_by: null,
      approved_at: null,
      deliverables: 'Working prototype with core features',
      submission_notes: null,
      supervisor_feedback: null
    },
    {
      milestone_id: 4,
      group_id: 1,
      title: 'Testing & Documentation',
      description: 'Complete testing and documentation',
      deadline: '2025-01-30T23:59:59',
      status: 'pending',
      created_by: 1,
      created_at: '2024-12-01T10:00:00',
      completed_at: null,
      approved_by: null,
      approved_at: null,
      deliverables: 'Test reports, User manual, Technical documentation',
      submission_notes: null,
      supervisor_feedback: null
    }
  ]);

  const [oldProgressReports] = useState([
    // OLD MOCK DATA - Kept for reference but not used
  ]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    fetchProgressData();

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchProgressData = async () => {
    try {
      setIsLoading(true);
      const storedUser = JSON.parse(localStorage.getItem('user'));

      if (!storedUser || !storedUser.group_id) {
        console.error('Student not in a group');
        setIsLoading(false);
        return;
      }

      const groupId = storedUser.group_id;

      // Fetch milestones
      const milestonesResponse = await milestoneService.getGroupMilestones(groupId);
      setMilestones(milestonesResponse.success ? milestonesResponse.milestones : []);

      // Fetch progress reports
      const reportsResponse = await progressService.getGroupReports(groupId);
      setProgressReports(reportsResponse.success ? reportsResponse.reports : []);

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching progress data:', error);
      setMilestones([]);
      setProgressReports([]);
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    try {
      if (!milestoneForm.title || !milestoneForm.description || !milestoneForm.deadline) {
        alert('Please fill all required fields');
        return;
      }

      const storedUser = JSON.parse(localStorage.getItem('user'));
      const response = await milestoneService.createMilestone({
        group_id: storedUser.group_id,
        title: milestoneForm.title,
        description: milestoneForm.description,
        deadline: milestoneForm.deadline,
        deliverables: milestoneForm.deliverables,
        status: 'pending'
      });

      if (response.success) {
        alert('Milestone created successfully!');
        setShowAddMilestoneModal(false);
        setMilestoneForm({ title: '', description: '', deadline: '', deliverables: '' });
        fetchProgressData();
      } else {
        alert(response.error || 'Failed to create milestone');
      }
    } catch (error) {
      console.error('Error creating milestone:', error);
      alert(error.response?.data?.error || 'Failed to create milestone');
    }
  };

  const handleSubmitMilestone = async (milestoneId) => {
    try {
      const notes = prompt('Enter submission notes (describe what you completed):');
      if (!notes) return;

      const response = await milestoneService.completeMilestone(milestoneId, notes);

      if (response.success) {
        alert('Milestone submitted for supervisor approval!');
        fetchProgressData();
      } else {
        alert(response.error || 'Failed to submit milestone');
      }
    } catch (error) {
      console.error('Error submitting milestone:', error);
      alert(error.response?.data?.error || 'Failed to submit milestone');
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    try {
      if (!reportForm.work_completed || !reportForm.report_period_start || !reportForm.report_period_end) {
        alert('Please fill all required fields');
        return;
      }

      const storedUser = JSON.parse(localStorage.getItem('user'));
      const response = await progressService.submitReport({
        group_id: storedUser.group_id,
        report_period_start: reportForm.report_period_start,
        report_period_end: reportForm.report_period_end,
        work_completed: reportForm.work_completed,
        challenges_faced: reportForm.challenges_faced,
        next_steps: reportForm.next_steps,
        hours_spent: parseFloat(reportForm.hours_spent) || 0
      });

      if (response.success) {
        alert('Progress report submitted successfully!');
        setShowAddReportModal(false);
        setReportForm({
          report_period_start: '',
          report_period_end: '',
          work_completed: '',
          challenges_faced: '',
          next_steps: '',
          hours_spent: 0
        });
        fetchProgressData();
      } else {
        alert(response.error || 'Failed to submit report');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      alert(error.response?.data?.error || 'Failed to submit report');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#6B7280',
      in_progress: '#3B82F6',
      completed: '#10B981',
      overdue: '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') return <CheckCircle />;
    if (status === 'overdue') return <Warning />;
    return <Flag />;
  };

  const completedMilestones = milestones.filter(m => m.status === 'completed').length;
  const totalMilestones = milestones.length;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones * 100).toFixed(1) : 0;
  const totalHours = progressReports.reduce((sum, r) => sum + (r.hours_spent || 0), 0);
  const averageRating = progressReports.filter(r => r.supervisor_rating).length > 0
    ? (progressReports.reduce((sum, r) => sum + (r.supervisor_rating || 0), 0) / progressReports.filter(r => r.supervisor_rating).length).toFixed(1)
    : 'N/A';

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading progress data...</p>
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
          <button className="nav-item active" onClick={() => navigate('/student/progress')}>
            <BarChart /> <span>Progress</span>
          </button>
        </nav>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="status-main">
        <div className="page-header">
          <h2>Project Progress</h2>
          <p>Track milestones and progress reports</p>
        </div>

        {/* Stats Cards */}
        <div className="progress-stats">
          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
              <TrendingUp />
            </div>
            <div className="stat-content">
              <h3>Overall Progress</h3>
              <div className="stat-value">{progressPercentage}%</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <Assignment />
            </div>
            <div className="stat-content">
              <h3>Milestones</h3>
              <div className="stat-value">{completedMilestones}/{totalMilestones}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <Schedule />
            </div>
            <div className="stat-content">
              <h3>Total Hours</h3>
              <div className="stat-value">{totalHours.toFixed(1)}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
              <Star />
            </div>
            <div className="stat-content">
              <h3>Avg Rating</h3>
              <div className="stat-value">{averageRating}</div>
            </div>
          </motion.div>
        </div>

        {/* Progress Bar */}
        <motion.div
          className="progress-overview-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3><BarChart /> Project Completion</h3>
          <div className="progress-bar-container">
            <motion.div
              className="progress-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, delay: 0.5 }}
            >
              <span className="progress-bar-label">{progressPercentage}%</span>
            </motion.div>
          </div>
          <div className="progress-bar-info">
            <span>{completedMilestones} of {totalMilestones} milestones completed</span>
          </div>
        </motion.div>

        {/* Milestones Section */}
        <motion.div
          className="milestones-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="section-header">
            <h3><Assignment /> Milestones Timeline</h3>
            <button className="btn-add-milestone" onClick={() => setShowAddMilestoneModal(true)}>
              <Add /> Add Milestone
            </button>
          </div>

          <div className="milestones-timeline">
            {milestones.map((milestone, index) => (
              <motion.div
                key={milestone.milestone_id}
                className={`milestone-card ${milestone.status}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
              >
                <div className="milestone-marker" style={{ background: getStatusColor(milestone.status) }}>
                  {getStatusIcon(milestone.status)}
                </div>
                <div className="milestone-content">
                  <div className="milestone-header">
                    <h4>{milestone.title}</h4>
                    <span className="milestone-status" style={{
                      background: milestone.approved_by ? '#10B981' :
                        (milestone.status === 'completed' && milestone.completed_at) ? '#F59E0B' : '#6B7280'
                    }}>
                      {milestone.approved_by ? 'APPROVED' :
                        (milestone.status === 'completed' && milestone.completed_at) ? 'PENDING APPROVAL' : 'NOT SUBMITTED'}
                    </span>
                  </div>
                  <p className="milestone-description">{milestone.description}</p>
                  <div className="milestone-meta">
                    <div className="meta-item">
                      <Schedule />
                      <span>Deadline: {new Date(milestone.deadline).toLocaleDateString()}</span>
                    </div>
                    {milestone.completed_at && (
                      <div className="meta-item">
                        <CheckCircle />
                        <span>Completed: {new Date(milestone.completed_at).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  {milestone.deliverables && (
                    <div className="milestone-deliverables">
                      <strong>Deliverables:</strong>
                      <p>{milestone.deliverables}</p>
                    </div>
                  )}
                  {milestone.supervisor_feedback && (
                    <div className="milestone-feedback">
                      <strong>Supervisor Feedback:</strong>
                      <p>{milestone.supervisor_feedback}</p>
                    </div>
                  )}

                  {/* Milestone Actions based on status */}
                  {milestone.status === 'pending' && !milestone.completed_at && (
                    <div className="milestone-actions">
                      <button
                        className="btn-submit-milestone"
                        onClick={() => handleSubmitMilestone(milestone.milestone_id)}
                      >
                        <CheckCircle /> Submit Milestone
                      </button>
                    </div>
                  )}

                  {milestone.status === 'completed' && milestone.completed_at && !milestone.approved_by && (
                    <div className="milestone-note" style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '12px',
                      background: '#FEF3C7',
                      borderRadius: '8px',
                      color: '#92400E',
                      fontSize: '14px'
                    }}>
                      <Warning style={{ fontSize: '18px', color: '#F59E0B' }} />
                      <span>Awaiting supervisor approval</span>
                    </div>
                  )}

                  {milestone.submission_notes && (
                    <div className="milestone-submission">
                      <strong>Your Submission Notes:</strong>
                      <p>{milestone.submission_notes}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {milestones.length === 0 && (
            <div className="no-milestones">
              <Assignment style={{ fontSize: 64, color: '#CBD5E1' }} />
              <h3>No milestones yet</h3>
              <p>Create your first milestone to start tracking progress</p>
            </div>
          )}
        </motion.div>

        {/* Progress Reports Section */}
        <motion.div
          className="reports-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <div className="section-header">
            <h3><Description /> Progress Reports</h3>
            <button className="btn-add-report" onClick={() => setShowAddReportModal(true)}>
              <Add /> Submit Report
            </button>
          </div>

          <div className="reports-grid">
            {progressReports.map((report, index) => (
              <motion.div
                key={report.report_id}
                className="report-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
              >
                <div className="report-header">
                  <div className="report-period">
                    <span className="period-label">Report Period</span>
                    <span className="period-dates">
                      {new Date(report.report_period_start).toLocaleDateString()} - {new Date(report.report_period_end).toLocaleDateString()}
                    </span>
                  </div>
                  {report.supervisor_rating && (
                    <div className="report-rating">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          style={{
                            color: i < report.supervisor_rating ? '#F59E0B' : '#E5E7EB',
                            fontSize: '20px'
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="report-section">
                  <h5>Work Completed</h5>
                  <p>{report.work_completed}</p>
                </div>

                {report.challenges_faced && (
                  <div className="report-section">
                    <h5>Challenges Faced</h5>
                    <p>{report.challenges_faced}</p>
                  </div>
                )}

                {report.next_steps && (
                  <div className="report-section">
                    <h5>Next Steps</h5>
                    <p>{report.next_steps}</p>
                  </div>
                )}

                <div className="report-meta">
                  <div className="meta-item">
                    <Schedule />
                    <span>{report.hours_spent} hours</span>
                  </div>
                  <div className="meta-item">
                    <PersonOutline />
                    <span>{report.submitted_by_name}</span>
                  </div>
                </div>

                {report.supervisor_feedback && (
                  <div className="report-feedback">
                    <strong>Supervisor Feedback:</strong>
                    <p>{report.supervisor_feedback}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {progressReports.length === 0 && (
            <div className="no-reports">
              <Description style={{ fontSize: 64, color: '#CBD5E1' }} />
              <h3>No progress reports yet</h3>
              <p>Submit your first progress report to track your work</p>
            </div>
          )}
        </motion.div>

        {/* Floating Action Button */}
        <motion.button
          className="fab-add"
          onClick={() => setShowAddReportModal(true)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          title="Submit Progress Report"
        >
          <Add />
        </motion.button>
      </main>

      {/* Add Milestone Modal */}
      {showAddMilestoneModal && (
        <div className="modal-overlay" onClick={() => setShowAddMilestoneModal(false)}>
          <motion.div
            className="modal-content"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Add Milestone</h3>
              <button className="modal-close" onClick={() => setShowAddMilestoneModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddMilestone} className="milestone-form">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={milestoneForm.title}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
                  placeholder="e.g., Requirements Analysis"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={milestoneForm.description}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
                  placeholder="Describe what needs to be accomplished..."
                  rows="3"
                  required
                />
              </div>

              <div className="form-group">
                <label>Deadline *</label>
                <input
                  type="date"
                  value={milestoneForm.deadline}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, deadline: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label>Deliverables</label>
                <textarea
                  value={milestoneForm.deliverables}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, deliverables: e.target.value })}
                  placeholder="List expected deliverables..."
                  rows="2"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel-modal" onClick={() => setShowAddMilestoneModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <Add /> Create Milestone
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Add Progress Report Modal */}
      {showAddReportModal && (
        <div className="modal-overlay" onClick={() => setShowAddReportModal(false)}>
          <motion.div
            className="modal-content"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Submit Progress Report</h3>
              <button className="modal-close" onClick={() => setShowAddReportModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmitReport} className="report-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Period Start *</label>
                  <input
                    type="date"
                    value={reportForm.report_period_start}
                    onChange={(e) => setReportForm({ ...reportForm, report_period_start: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Period End *</label>
                  <input
                    type="date"
                    value={reportForm.report_period_end}
                    onChange={(e) => setReportForm({ ...reportForm, report_period_end: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Work Completed *</label>
                <textarea
                  value={reportForm.work_completed}
                  onChange={(e) => setReportForm({ ...reportForm, work_completed: e.target.value })}
                  placeholder="Describe what you accomplished during this period..."
                  rows="4"
                  required
                />
              </div>

              <div className="form-group">
                <label>Challenges Faced</label>
                <textarea
                  value={reportForm.challenges_faced}
                  onChange={(e) => setReportForm({ ...reportForm, challenges_faced: e.target.value })}
                  placeholder="Describe any challenges or obstacles..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Next Steps</label>
                <textarea
                  value={reportForm.next_steps}
                  onChange={(e) => setReportForm({ ...reportForm, next_steps: e.target.value })}
                  placeholder="What are your plans for the next period..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Hours Spent</label>
                <input
                  type="number"
                  value={reportForm.hours_spent}
                  onChange={(e) => setReportForm({ ...reportForm, hours_spent: e.target.value })}
                  min="0"
                  step="0.5"
                  placeholder="0"
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel-modal" onClick={() => setShowAddReportModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <Add /> Submit Report
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default StudentProgress;
