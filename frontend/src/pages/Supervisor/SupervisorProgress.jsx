import {
    AccessTime,
    Add,
    Assignment,
    Book,
    CheckCircle,
    Close,
    Dashboard,
    Description,
    Event,
    Folder,
    Group,
    Logout,
    Menu,
    PersonOutline,
    Settings,
    Star,
    SupervisorAccount,
    TrendingUp
} from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import milestoneService from '../../services/milestoneService';
import progressService from '../../services/progressService';
import './SupervisorProgress.css';

const SupervisorProgress = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [activeTab, setActiveTab] = useState('milestones'); // milestones or reports
    const [milestones, setMilestones] = useState([]);
    const [progressReports, setProgressReports] = useState([]);
    const [selectedMilestone, setSelectedMilestone] = useState(null);
    const [selectedReport, setSelectedReport] = useState(null);
    const [showMilestoneModal, setShowMilestoneModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [rating, setRating] = useState(5);
    const [newMilestone, setNewMilestone] = useState({
        group_id: '',
        title: '',
        description: '',
        deadline: '',
        deliverables: ''
    });
    const [supervisedGroups, setSupervisedGroups] = useState([]);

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

            if (!storedUser || !storedUser.faculty_id) {
                console.error('No faculty_id found');
                setIsLoading(false);
                return;
            }

            // Fetch supervised groups
            try {
                const supervisionResponse = await fetch(`http://localhost:5000/api/supervision/my-groups`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                const supervisionData = await supervisionResponse.json();
                if (supervisionData.success) {
                    // Extract group info from the response
                    const groupsList = (supervisionData.groups || []).map(g => ({
                        group_id: g.supervision.group_id,
                        project_title: g.proposal?.title || 'No title'
                    }));
                    setSupervisedGroups(groupsList);
                }
            } catch (err) {
                console.error('Error fetching supervised groups:', err);
                setSupervisedGroups([]);
            }

            // Fetch milestones from all supervised groups
            const milestonesResponse = await milestoneService.getSupervisorMilestones(storedUser.faculty_id);
            setMilestones(milestonesResponse.success ? milestonesResponse.milestones : []);

            // Fetch progress reports from all supervised groups
            const reportsResponse = await progressService.getSupervisorReports(storedUser.faculty_id);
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

    const handleApproveMilestone = async () => {
        try {
            if (feedback.length < 20) {
                alert('Feedback must be at least 20 characters');
                return;
            }

            const response = await milestoneService.approveMilestone(selectedMilestone.milestone_id, feedback);

            if (response.success) {
                alert('Milestone approved successfully!');
                setShowMilestoneModal(false);
                setSelectedMilestone(null);
                setFeedback('');
                fetchProgressData();
            } else {
                alert(response.error || 'Failed to approve milestone');
            }
        } catch (error) {
            console.error('Error approving milestone:', error);
            alert(error.response?.data?.error || 'Failed to approve milestone');
        }
    };

    const handleProvideFeedback = async () => {
        try {
            if (feedback.length < 20) {
                alert('Feedback must be at least 20 characters');
                return;
            }

            const response = await progressService.provideFeedback(selectedReport.report_id, feedback, rating);

            if (response.success) {
                alert('Feedback provided successfully!');
                setShowReportModal(false);
                setSelectedReport(null);
                setFeedback('');
                setRating(5);
                fetchProgressData();
            } else {
                alert(response.error || 'Failed to provide feedback');
            }
        } catch (error) {
            console.error('Error providing feedback:', error);
            alert(error.response?.data?.error || 'Failed to provide feedback');
        }
    };

    const handleAddMilestone = async (e) => {
        e.preventDefault();
        try {
            if (!newMilestone.group_id || !newMilestone.title || !newMilestone.deadline) {
                alert('Please fill all required fields');
                return;
            }

            const response = await milestoneService.createMilestone(newMilestone);

            if (response.success) {
                alert('Milestone created successfully!');
                setShowAddMilestoneModal(false);
                setNewMilestone({
                    group_id: '',
                    title: '',
                    description: '',
                    deadline: '',
                    deliverables: ''
                });
                fetchProgressData();
            } else {
                alert(response.error || 'Failed to create milestone');
            }
        } catch (error) {
            console.error('Error creating milestone:', error);
            alert(error.response?.data?.error || 'Failed to create milestone');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#10B981';
            case 'in_progress': return '#3B82F6';
            case 'pending': return '#6B7280';
            case 'overdue': return '#EF4444';
            default: return '#6B7280';
        }
    };

    // Pending milestones are those submitted by students but not yet approved
    const pendingMilestones = milestones.filter(m => m.status === 'completed' && m.completed_at && !m.approved_by);
    const pendingReports = progressReports.filter(r => !r.supervisor_feedback);

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading progress data...</p>
            </div>
        );
    }

    return (
        <div className="logbook-page">
            <header className="logbook-header">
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

            <aside className={`logbook-sidebar ${isSidebarOpen ? 'open' : ''}`}>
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
                    <button className="nav-item" onClick={() => navigate('/supervisor/dashboard')}>
                        <Dashboard /> <span>Dashboard</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/students')}>
                        <Group /> <span>My Students</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/logbook')}>
                        <Book /> <span>Logbook Review</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/supervisor/progress')}>
                        <TrendingUp /> <span>Progress Review</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
                        <Assignment /> <span>Evaluations</span>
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

            <main className="logbook-main">
                <div className="page-header">
                    <div>
                        <h2>Progress Review</h2>
                        <p>Review and approve student milestones and progress reports</p>
                    </div>
                    <button
                        className="btn-add-milestone"
                        onClick={() => setShowAddMilestoneModal(true)}
                    >
                        <Add /> Add Milestone
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
                            <Assignment />
                        </div>
                        <div className="stat-content">
                            <h3>Pending Approval</h3>
                            <p className="stat-value">{pendingMilestones.length}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
                            <Description />
                        </div>
                        <div className="stat-content">
                            <h3>Pending Reports</h3>
                            <p className="stat-value">{pendingReports.length}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
                            <CheckCircle />
                        </div>
                        <div className="stat-content">
                            <h3>Completed</h3>
                            <p className="stat-value">{milestones.filter(m => m.approved_by).length}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
                            <Star />
                        </div>
                        <div className="stat-content">
                            <h3>Total Reports</h3>
                            <p className="stat-value">{progressReports.length}</p>
                        </div>
                    </motion.div>
                </div>

                {/* Tabs */}
                <div className="tabs-container">
                    <button
                        className={`tab-btn ${activeTab === 'milestones' ? 'active' : ''}`}
                        onClick={() => setActiveTab('milestones')}
                    >
                        <Assignment /> Milestones ({pendingMilestones.length} pending approval)
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        <Description /> Progress Reports ({pendingReports.length} pending)
                    </button>
                </div>

                {/* Milestones Tab */}
                {activeTab === 'milestones' && (
                    <div className="content-section">
                        {milestones.map((milestone, index) => (
                            <motion.div
                                key={milestone.milestone_id}
                                className="progress-card"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className="card-header">
                                    <div>
                                        <h3>{milestone.title}</h3>
                                        <p className="card-meta">
                                            {milestone.project_title || `Group ${milestone.group_id}`} •
                                            Deadline: {formatDate(milestone.deadline)}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        {milestone.approved_by ? (
                                            <span className="status-badge" style={{ background: '#10B981' }}>
                                                Approved
                                            </span>
                                        ) : milestone.status === 'completed' && milestone.completed_at ? (
                                            <span className="status-badge" style={{ background: '#F59E0B' }}>
                                                Pending Approval
                                            </span>
                                        ) : (
                                            <span className="status-badge" style={{ background: '#6B7280' }}>
                                                Not Submitted
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <p className="card-description">{milestone.description}</p>

                                {milestone.deliverables && (
                                    <div className="card-section">
                                        <strong>Deliverables:</strong>
                                        <p>{milestone.deliverables}</p>
                                    </div>
                                )}

                                {milestone.submission_notes && (
                                    <div className="card-section">
                                        <strong>Submission Notes:</strong>
                                        <p>{milestone.submission_notes}</p>
                                    </div>
                                )}

                                {milestone.supervisor_feedback && (
                                    <div className="card-section feedback-section">
                                        <strong>Your Feedback:</strong>
                                        <p>{milestone.supervisor_feedback}</p>
                                        <span className="approved-date">Approved on {formatDate(milestone.approved_at)}</span>
                                    </div>
                                )}

                                <div className="card-actions">
                                    {milestone.status === 'completed' && milestone.completed_at && !milestone.approved_by ? (
                                        <button
                                            className="btn-verify"
                                            onClick={() => {
                                                setSelectedMilestone(milestone);
                                                setFeedback('');
                                                setShowMilestoneModal(true);
                                            }}
                                        >
                                            <CheckCircle /> Review & Approve
                                        </button>
                                    ) : milestone.approved_by ? (
                                        <button
                                            className="btn-view"
                                            onClick={() => {
                                                setSelectedMilestone(milestone);
                                                setFeedback(milestone.supervisor_feedback || '');
                                                setShowMilestoneModal(true);
                                            }}
                                        >
                                            <Description /> View Details
                                        </button>
                                    ) : (
                                        <div className="milestone-note" style={{
                                            padding: '8px 12px',
                                            background: '#F3F4F6',
                                            borderRadius: '6px',
                                            color: '#6B7280',
                                            fontSize: '13px'
                                        }}>
                                            Waiting for student submission
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}

                        {milestones.length === 0 && (
                            <div className="no-data">
                                <Assignment style={{ fontSize: 64, color: '#CBD5E1' }} />
                                <h3>No milestones yet</h3>
                                <p>Your students haven't created any milestones</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Progress Reports Tab */}
                {activeTab === 'reports' && (
                    <div className="content-section">
                        {progressReports.map((report, index) => (
                            <motion.div
                                key={report.report_id}
                                className="progress-card"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <div className="card-header">
                                    <div>
                                        <h3>{report.project_title || `Group ${report.group_id}`}</h3>
                                        <p className="card-meta">
                                            {formatDate(report.report_period_start)} - {formatDate(report.report_period_end)} •
                                            {report.hours_spent} hours •
                                            Submitted by {report.submitted_by_name}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                                        {!report.supervisor_feedback ? (
                                            <span className="status-badge" style={{ background: '#F59E0B' }}>
                                                Pending Review
                                            </span>
                                        ) : (
                                            <>
                                                <span className="status-badge" style={{ background: '#10B981' }}>
                                                    Reviewed
                                                </span>
                                                {report.supervisor_rating && (
                                                    <div className="rating-display">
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
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className="card-section">
                                    <strong>Work Completed:</strong>
                                    <p>{report.work_completed}</p>
                                </div>

                                {report.challenges_faced && (
                                    <div className="card-section">
                                        <strong>Challenges Faced:</strong>
                                        <p>{report.challenges_faced}</p>
                                    </div>
                                )}

                                {report.next_steps && (
                                    <div className="card-section">
                                        <strong>Next Steps:</strong>
                                        <p>{report.next_steps}</p>
                                    </div>
                                )}

                                {report.supervisor_feedback && (
                                    <div className="card-section feedback-section">
                                        <strong>Your Feedback:</strong>
                                        <p>{report.supervisor_feedback}</p>
                                        <span className="approved-date">Reviewed on {formatDate(report.feedback_date)}</span>
                                    </div>
                                )}

                                <div className="card-actions">
                                    {!report.supervisor_feedback ? (
                                        <button
                                            className="btn-verify"
                                            onClick={() => {
                                                setSelectedReport(report);
                                                setFeedback('');
                                                setRating(5);
                                                setShowReportModal(true);
                                            }}
                                        >
                                            <Star /> Review & Rate
                                        </button>
                                    ) : (
                                        <button
                                            className="btn-view"
                                            onClick={() => {
                                                setSelectedReport(report);
                                                setFeedback(report.supervisor_feedback || '');
                                                setRating(report.supervisor_rating || 5);
                                                setShowReportModal(true);
                                            }}
                                        >
                                            <Description /> View Details
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        ))}

                        {progressReports.length === 0 && (
                            <div className="no-data">
                                <Description style={{ fontSize: 64, color: '#CBD5E1' }} />
                                <h3>No progress reports yet</h3>
                                <p>Your students haven't submitted any progress reports</p>
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Approve Milestone Modal */}
            <AnimatePresence>
                {showMilestoneModal && selectedMilestone && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowMilestoneModal(false)}
                    >
                        <motion.div
                            className="modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h3>{selectedMilestone.approved_by ? 'Milestone Details' : 'Review & Approve Milestone'}</h3>
                                <button className="modal-close" onClick={() => setShowMilestoneModal(false)}>
                                    <Close />
                                </button>
                            </div>

                            <div className="modal-body">
                                <div className="modal-section">
                                    <h4>{selectedMilestone.title}</h4>
                                    <p>{selectedMilestone.description}</p>
                                </div>

                                {selectedMilestone.deliverables && (
                                    <div className="modal-section">
                                        <label>Deliverables</label>
                                        <p>{selectedMilestone.deliverables}</p>
                                    </div>
                                )}

                                {selectedMilestone.submission_notes && (
                                    <div className="modal-section">
                                        <label>Student Submission Notes</label>
                                        <p style={{
                                            background: '#F9FAFB',
                                            padding: '12px',
                                            borderRadius: '6px',
                                            borderLeft: '3px solid #3B82F6'
                                        }}>
                                            {selectedMilestone.submission_notes}
                                        </p>
                                        {selectedMilestone.completed_at && (
                                            <small style={{ color: '#6B7280', marginTop: '4px', display: 'block' }}>
                                                Submitted on {formatDate(selectedMilestone.completed_at)}
                                            </small>
                                        )}
                                    </div>
                                )}

                                {selectedMilestone.status === 'completed' && selectedMilestone.completed_at && !selectedMilestone.approved_by ? (
                                    <div className="modal-section">
                                        <label>Your Approval Feedback * (minimum 20 characters)</label>
                                        <textarea
                                            value={feedback}
                                            onChange={(e) => setFeedback(e.target.value)}
                                            placeholder="Provide feedback on the student's submission..."
                                            rows="4"
                                        />
                                        <small>{feedback.length} / 20 characters</small>
                                    </div>
                                ) : selectedMilestone.supervisor_feedback && (
                                    <div className="modal-section feedback-section">
                                        <label>Your Approval Feedback</label>
                                        <p>{selectedMilestone.supervisor_feedback}</p>
                                        <span className="approved-date">Approved on {formatDate(selectedMilestone.approved_at)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="modal-footer">
                                {selectedMilestone.status === 'completed' && selectedMilestone.completed_at && !selectedMilestone.approved_by ? (
                                    <>
                                        <button className="btn-cancel" onClick={() => setShowMilestoneModal(false)}>
                                            Cancel
                                        </button>
                                        <button className="btn-approve" onClick={handleApproveMilestone}>
                                            <CheckCircle /> Approve Milestone
                                        </button>
                                    </>
                                ) : (
                                    <button className="btn-cancel" onClick={() => setShowMilestoneModal(false)}>
                                        Close
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Provide Feedback Modal */}
            <AnimatePresence>
                {showReportModal && selectedReport && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowReportModal(false)}
                    >
                        <motion.div
                            className="modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h3>Provide Feedback</h3>
                                <button className="modal-close" onClick={() => setShowReportModal(false)}>
                                    <Close />
                                </button>
                            </div>

                            <div className="modal-body">
                                <div className="modal-section">
                                    <h4>{selectedReport.project_title || `Group ${selectedReport.group_id}`}</h4>
                                    <p className="modal-meta">
                                        {formatDate(selectedReport.report_period_start)} - {formatDate(selectedReport.report_period_end)} •
                                        {selectedReport.hours_spent} hours spent
                                    </p>
                                </div>

                                <div className="modal-section">
                                    <label>Work Completed</label>
                                    <p>{selectedReport.work_completed}</p>
                                </div>

                                {selectedReport.challenges_faced && (
                                    <div className="modal-section">
                                        <label>Challenges Faced</label>
                                        <p>{selectedReport.challenges_faced}</p>
                                    </div>
                                )}

                                {selectedReport.next_steps && (
                                    <div className="modal-section">
                                        <label>Next Steps</label>
                                        <p>{selectedReport.next_steps}</p>
                                    </div>
                                )}

                                {!selectedReport.supervisor_feedback ? (
                                    <>
                                        <div className="modal-section">
                                            <label>Your Feedback * (minimum 20 characters)</label>
                                            <textarea
                                                value={feedback}
                                                onChange={(e) => setFeedback(e.target.value)}
                                                placeholder="Provide your feedback on this progress report..."
                                                rows="4"
                                            />
                                            <small>{feedback.length} / 20 characters</small>
                                        </div>

                                        <div className="modal-section">
                                            <label>Rating (1-5 stars)</label>
                                            <div className="rating-selector">
                                                {[1, 2, 3, 4, 5].map(star => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        className={`star-btn ${rating >= star ? 'active' : ''}`}
                                                        onClick={() => setRating(star)}
                                                    >
                                                        ⭐
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="modal-section feedback-section">
                                        <label>Your Feedback</label>
                                        <p>{selectedReport.supervisor_feedback}</p>
                                        <div className="rating-display" style={{ marginTop: '12px' }}>
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    style={{
                                                        color: i < selectedReport.supervisor_rating ? '#F59E0B' : '#E5E7EB',
                                                        fontSize: '24px'
                                                    }}
                                                />
                                            ))}
                                        </div>
                                        <span className="approved-date">Reviewed on {formatDate(selectedReport.feedback_date)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="modal-footer">
                                {!selectedReport.supervisor_feedback ? (
                                    <>
                                        <button className="btn-cancel" onClick={() => setShowReportModal(false)}>
                                            Cancel
                                        </button>
                                        <button className="btn-approve" onClick={handleProvideFeedback}>
                                            <Star /> Submit Feedback
                                        </button>
                                    </>
                                ) : (
                                    <button className="btn-cancel" onClick={() => setShowReportModal(false)}>
                                        Close
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Add Milestone Modal */}
            <AnimatePresence>
                {showAddMilestoneModal && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAddMilestoneModal(false)}
                    >
                        <motion.div
                            className="modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h3>Create New Milestone</h3>
                                <button className="modal-close" onClick={() => setShowAddMilestoneModal(false)}>
                                    <Close />
                                </button>
                            </div>

                            <form onSubmit={handleAddMilestone}>
                                <div className="modal-body">
                                    <div className="modal-section">
                                        <label>Select Group *</label>
                                        <select
                                            value={newMilestone.group_id}
                                            onChange={(e) => setNewMilestone({ ...newMilestone, group_id: e.target.value })}
                                            required
                                            style={{
                                                width: '100%',
                                                padding: '10px',
                                                border: '1px solid #D1D5DB',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        >
                                            <option value="">Choose a group...</option>
                                            {supervisedGroups.map(supervision => (
                                                <option key={supervision.group_id} value={supervision.group_id}>
                                                    Group {supervision.group_id} - {supervision.project_title || 'No title'}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="modal-section">
                                        <label>Milestone Title *</label>
                                        <input
                                            type="text"
                                            value={newMilestone.title}
                                            onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                                            placeholder="e.g., Complete Literature Review"
                                            required
                                            style={{
                                                width: '100%',
                                                padding: '10px',
                                                border: '1px solid #D1D5DB',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>

                                    <div className="modal-section">
                                        <label>Description</label>
                                        <textarea
                                            value={newMilestone.description}
                                            onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                                            placeholder="Describe what needs to be accomplished..."
                                            rows="3"
                                        />
                                    </div>

                                    <div className="modal-section">
                                        <label>Deadline *</label>
                                        <input
                                            type="date"
                                            value={newMilestone.deadline}
                                            onChange={(e) => setNewMilestone({ ...newMilestone, deadline: e.target.value })}
                                            required
                                            style={{
                                                width: '100%',
                                                padding: '10px',
                                                border: '1px solid #D1D5DB',
                                                borderRadius: '8px',
                                                fontSize: '14px'
                                            }}
                                        />
                                    </div>

                                    <div className="modal-section">
                                        <label>Expected Deliverables</label>
                                        <textarea
                                            value={newMilestone.deliverables}
                                            onChange={(e) => setNewMilestone({ ...newMilestone, deliverables: e.target.value })}
                                            placeholder="List the expected deliverables..."
                                            rows="3"
                                        />
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={() => setShowAddMilestoneModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn-approve">
                                        <Add /> Create Milestone
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SupervisorProgress;
