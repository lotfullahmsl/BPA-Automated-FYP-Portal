import {
    AccessTime,
    Assignment,
    Book,
    CheckCircle,
    Close,
    Dashboard,
    Event,
    Group,
    LocationOn,
    Logout,
    Menu,
    Notifications,
    PersonOutline,
    Schedule,
    Search,
    Settings,
    SupervisorAccount,
    Visibility
} from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './LogbookReview.css';

const LogbookReview = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [logbookData, setLogbookData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all, pending, verified
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [supervisorFeedback, setSupervisorFeedback] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchLogbookData();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchLogbookData = async () => {
        try {
            // TODO: Replace with actual API call
            // GET /api/logbook/supervisor/entries
            setTimeout(() => {
                setLogbookData({
                    totalEntries: 24,
                    pendingVerification: 5,
                    verifiedEntries: 19,
                    verificationRate: 79,
                    entries: [
                        {
                            meeting_id: 1,
                            group_id: 1,
                            group_name: 'AI-Powered Disease Diagnosis System',
                            students: ['Ahmed Khan', 'Sara Ali', 'Hassan Raza'],
                            supervisor_id: 1,
                            meeting_date: '2025-12-05T10:00:00',
                            duration_minutes: 60,
                            location: 'Room A-205',
                            agenda: 'Review Chapter 3 progress, discuss implementation challenges, plan next sprint',
                            status: 'completed',
                            discussion_points: 'Discussed the implementation of the CNN model for disease classification. Team has completed data preprocessing and is ready to start model training. Addressed concerns about dataset imbalance.',
                            action_items: '1. Complete model training by Dec 10\n2. Prepare accuracy metrics report\n3. Start working on Chapter 4 documentation',
                            next_meeting_date: '2025-12-12T10:00:00',
                            student_signature: 'data:image/png;base64,signature_data',
                            verification_status: 'pending',
                            supervisor_feedback: null,
                            created_at: '2025-12-05T11:30:00'
                        },
                        {
                            meeting_id: 2,
                            group_id: 2,
                            group_name: 'Smart Traffic Management System',
                            students: ['Ali Hassan', 'Fatima Khan'],
                            supervisor_id: 1,
                            meeting_date: '2025-12-03T14:00:00',
                            duration_minutes: 45,
                            location: 'Online - Zoom',
                            agenda: 'IoT sensor integration review, database schema discussion',
                            status: 'completed',
                            discussion_points: 'Reviewed the IoT sensor integration architecture. Team successfully connected Arduino sensors to the cloud platform. Discussed database optimization strategies.',
                            action_items: '1. Optimize database queries\n2. Implement real-time data visualization\n3. Test system with multiple sensors',
                            next_meeting_date: '2025-12-10T14:00:00',
                            student_signature: 'data:image/png;base64,signature_data',
                            verification_status: 'verified',
                            supervisor_feedback: 'Excellent progress on IoT integration. Keep up the good work!',
                            verified_at: '2025-12-03T15:30:00',
                            created_at: '2025-12-03T15:00:00'
                        },
                        {
                            meeting_id: 3,
                            group_id: 3,
                            group_name: 'E-Learning Platform with Adaptive Learning',
                            students: ['Usman Ahmed', 'Ayesha Malik', 'Bilal Khan'],
                            supervisor_id: 1,
                            meeting_date: '2025-12-01T11:00:00',
                            duration_minutes: 60,
                            location: 'Room B-103',
                            agenda: 'Sprint review, adaptive algorithm discussion, UI/UX feedback',
                            status: 'completed',
                            discussion_points: 'Reviewed the adaptive learning algorithm implementation. Discussed user interface improvements based on usability testing feedback.',
                            action_items: '1. Refine adaptive algorithm\n2. Implement UI improvements\n3. Conduct user testing with 10 participants',
                            next_meeting_date: '2025-12-08T11:00:00',
                            student_signature: 'data:image/png;base64,signature_data',
                            verification_status: 'pending',
                            supervisor_feedback: null,
                            created_at: '2025-12-01T12:15:00'
                        },
                        {
                            meeting_id: 4,
                            group_id: 1,
                            group_name: 'AI-Powered Disease Diagnosis System',
                            students: ['Ahmed Khan', 'Sara Ali', 'Hassan Raza'],
                            supervisor_id: 1,
                            meeting_date: '2025-11-28T10:00:00',
                            duration_minutes: 60,
                            location: 'Room A-205',
                            agenda: 'Dataset preparation review, model architecture discussion',
                            status: 'completed',
                            discussion_points: 'Reviewed dataset preparation methodology. Discussed various CNN architectures suitable for medical image classification.',
                            action_items: '1. Complete dataset augmentation\n2. Research transfer learning approaches\n3. Prepare literature review section',
                            next_meeting_date: '2025-12-05T10:00:00',
                            student_signature: 'data:image/png;base64,signature_data',
                            verification_status: 'verified',
                            supervisor_feedback: 'Good progress on dataset preparation. Consider using VGG16 for transfer learning.',
                            verified_at: '2025-11-28T11:00:00',
                            created_at: '2025-11-28T10:45:00'
                        },
                        {
                            meeting_id: 5,
                            group_id: 2,
                            group_name: 'Smart Traffic Management System',
                            students: ['Ali Hassan', 'Fatima Khan'],
                            supervisor_id: 1,
                            meeting_date: '2025-11-26T14:00:00',
                            duration_minutes: 45,
                            location: 'Online - Zoom',
                            agenda: 'Hardware setup review, initial testing results',
                            status: 'completed',
                            discussion_points: 'Reviewed hardware setup and initial sensor readings. Discussed data accuracy and calibration requirements.',
                            action_items: '1. Calibrate all sensors\n2. Set up cloud database\n3. Implement data logging',
                            next_meeting_date: '2025-12-03T14:00:00',
                            student_signature: 'data:image/png;base64,signature_data',
                            verification_status: 'verified',
                            supervisor_feedback: 'Hardware setup looks good. Focus on data accuracy.',
                            verified_at: '2025-11-26T15:00:00',
                            created_at: '2025-11-26T14:50:00'
                        }
                    ]
                });
                setIsLoading(false);
            }, 1000);
        } catch (error) {
            console.error('Error fetching logbook data:', error);
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const formatDate = (dateString) => {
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

    const formatDateOnly = (dateString) => {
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
            case 'verified': return '#10B981';
            case 'pending': return '#F59E0B';
            case 'rejected': return '#EF4444';
            default: return '#64748B';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'verified': return 'Verified';
            case 'pending': return 'Pending';
            case 'rejected': return 'Rejected';
            default: return status;
        }
    };

    const handleVerifyEntry = (entry) => {
        setSelectedEntry(entry);
        setSupervisorFeedback('');
        setShowVerifyModal(true);
    };

    const handleSubmitVerification = async () => {
        try {
            // TODO: Replace with actual API call
            // POST /api/logbook/entries/:id/verify
            console.log('Verifying entry:', selectedEntry.meeting_id);
            console.log('Feedback:', supervisorFeedback);

            // Update local state
            setLogbookData(prev => ({
                ...prev,
                pendingVerification: prev.pendingVerification - 1,
                verifiedEntries: prev.verifiedEntries + 1,
                entries: prev.entries.map(entry =>
                    entry.meeting_id === selectedEntry.meeting_id
                        ? { ...entry, verification_status: 'verified', supervisor_feedback: supervisorFeedback }
                        : entry
                )
            }));

            setShowVerifyModal(false);
            setSelectedEntry(null);
            setSupervisorFeedback('');
        } catch (error) {
            console.error('Error verifying entry:', error);
        }
    };

    const filteredEntries = logbookData?.entries.filter(entry => {
        const matchesStatus = filterStatus === 'all' || entry.verification_status === filterStatus;
        const matchesSearch = entry.group_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            entry.students.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesStatus && matchesSearch;
    }) || [];

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading logbook entries...</p>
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

                    <motion.button className="notification-btn" whileHover={{ scale: 1.05 }}>
                        <Notifications />
                        <span className="notification-badge">5</span>
                    </motion.button>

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
                    <button className="nav-item active" onClick={() => navigate('/supervisor/logbook')}>
                        <Book /> <span>Logbook Review</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
                        <Assignment /> <span>Evaluations</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/meetings')}>
                        <Event /> <span>Meetings</span>
                    </button>
                </nav>
            </aside>

            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
            )}

            <main className="logbook-main">
                <div className="page-header">
                    <h2>Logbook Review</h2>
                    <p>Review and verify student meeting entries</p>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
                            <Book />
                        </div>
                        <div className="stat-content">
                            <h3>Total Entries</h3>
                            <p className="stat-value">{logbookData?.totalEntries}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
                            <Schedule />
                        </div>
                        <div className="stat-content">
                            <h3>Pending Verification</h3>
                            <p className="stat-value">{logbookData?.pendingVerification}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
                            <CheckCircle />
                        </div>
                        <div className="stat-content">
                            <h3>Verified Entries</h3>
                            <p className="stat-value">{logbookData?.verifiedEntries}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
                            <Assignment />
                        </div>
                        <div className="stat-content">
                            <h3>Verification Rate</h3>
                            <p className="stat-value">{logbookData?.verificationRate}%</p>
                        </div>
                    </motion.div>
                </div>

                {/* Search and Filter */}
                <div className="controls-section">
                    <div className="search-box">
                        <Search />
                        <input
                            type="text"
                            placeholder="Search by project or student name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="filter-buttons">
                        <button
                            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('all')}
                        >
                            All ({logbookData?.entries.length})
                        </button>
                        <button
                            className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('pending')}
                        >
                            Pending ({logbookData?.entries.filter(e => e.verification_status === 'pending').length})
                        </button>
                        <button
                            className={`filter-btn ${filterStatus === 'verified' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('verified')}
                        >
                            Verified ({logbookData?.entries.filter(e => e.verification_status === 'verified').length})
                        </button>
                    </div>
                </div>

                {/* Entries Timeline */}
                <div className="entries-timeline">
                    {filteredEntries.map((entry, index) => (
                        <motion.div
                            key={entry.meeting_id}
                            className="entry-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + index * 0.1 }}
                        >
                            <div className="entry-header">
                                <div className="entry-title-section">
                                    <h3>{entry.group_name}</h3>
                                    <div className="entry-meta">
                                        <span className="entry-date">
                                            <Event /> {formatDate(entry.meeting_date)}
                                        </span>
                                        <span className="entry-duration">
                                            <AccessTime /> {entry.duration_minutes} min
                                        </span>
                                        <span className="entry-location">
                                            <LocationOn /> {entry.location}
                                        </span>
                                    </div>
                                </div>
                                <span
                                    className="status-badge"
                                    style={{ background: getStatusColor(entry.verification_status) }}
                                >
                                    {getStatusLabel(entry.verification_status)}
                                </span>
                            </div>

                            <div className="entry-students">
                                <PersonOutline />
                                <span>{entry.students.join(', ')}</span>
                            </div>

                            <div className="entry-content">
                                <div className="entry-section">
                                    <h4>Agenda</h4>
                                    <p>{entry.agenda}</p>
                                </div>

                                <div className="entry-section">
                                    <h4>Discussion Points</h4>
                                    <p>{entry.discussion_points}</p>
                                </div>

                                <div className="entry-section">
                                    <h4>Action Items</h4>
                                    <pre className="action-items">{entry.action_items}</pre>
                                </div>

                                {entry.next_meeting_date && (
                                    <div className="entry-section">
                                        <h4>Next Meeting</h4>
                                        <p><Schedule /> {formatDateOnly(entry.next_meeting_date)}</p>
                                    </div>
                                )}

                                {entry.supervisor_feedback && (
                                    <div className="entry-section feedback-section">
                                        <h4>Supervisor Feedback</h4>
                                        <p>{entry.supervisor_feedback}</p>
                                        {entry.verified_at && (
                                            <span className="verified-date">Verified on {formatDate(entry.verified_at)}</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="entry-actions">
                                {entry.verification_status === 'pending' ? (
                                    <button
                                        className="btn-verify"
                                        onClick={() => handleVerifyEntry(entry)}
                                    >
                                        <CheckCircle /> Verify Entry
                                    </button>
                                ) : (
                                    <button
                                        className="btn-view"
                                        onClick={() => handleVerifyEntry(entry)}
                                    >
                                        <Visibility /> View Details
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>

            {/* Verification Modal */}
            <AnimatePresence>
                {showVerifyModal && selectedEntry && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowVerifyModal(false)}
                    >
                        <motion.div
                            className="modal-content"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h3>Verify Logbook Entry</h3>
                                <button className="modal-close" onClick={() => setShowVerifyModal(false)}>
                                    <Close />
                                </button>
                            </div>

                            <div className="modal-body">
                                <div className="modal-section">
                                    <h4>{selectedEntry.group_name}</h4>
                                    <p className="modal-meta">
                                        {formatDate(selectedEntry.meeting_date)} • {selectedEntry.duration_minutes} min • {selectedEntry.location}
                                    </p>
                                </div>

                                <div className="modal-section">
                                    <label>Students</label>
                                    <p>{selectedEntry.students.join(', ')}</p>
                                </div>

                                <div className="modal-section">
                                    <label>Agenda</label>
                                    <p>{selectedEntry.agenda}</p>
                                </div>

                                <div className="modal-section">
                                    <label>Discussion Points</label>
                                    <p>{selectedEntry.discussion_points}</p>
                                </div>

                                <div className="modal-section">
                                    <label>Action Items</label>
                                    <pre>{selectedEntry.action_items}</pre>
                                </div>

                                {selectedEntry.verification_status === 'pending' && (
                                    <div className="modal-section">
                                        <label>Supervisor Feedback *</label>
                                        <textarea
                                            value={supervisorFeedback}
                                            onChange={(e) => setSupervisorFeedback(e.target.value)}
                                            placeholder="Provide your feedback on this meeting..."
                                            rows="4"
                                        />
                                    </div>
                                )}

                                {selectedEntry.supervisor_feedback && (
                                    <div className="modal-section feedback-section">
                                        <label>Supervisor Feedback</label>
                                        <p>{selectedEntry.supervisor_feedback}</p>
                                        <span className="verified-date">Verified on {formatDate(selectedEntry.verified_at)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="modal-footer">
                                {selectedEntry.verification_status === 'pending' ? (
                                    <>
                                        <button
                                            className="btn-cancel"
                                            onClick={() => setShowVerifyModal(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="btn-submit"
                                            onClick={handleSubmitVerification}
                                            disabled={!supervisorFeedback.trim()}
                                        >
                                            <CheckCircle /> Verify Entry
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        className="btn-cancel"
                                        onClick={() => setShowVerifyModal(false)}
                                    >
                                        Close
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LogbookReview;
