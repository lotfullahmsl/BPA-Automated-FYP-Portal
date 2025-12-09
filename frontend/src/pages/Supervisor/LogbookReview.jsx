import {
    AccessTime,
    Assignment,
    Book,
    CheckCircle,
    Close,
    Dashboard,
    Event,
    Folder,
    Group,
    Logout,
    Menu,
    PersonOutline,
    Schedule,
    Search,
    Settings,
    SupervisorAccount,
    TrendingUp,
    Visibility,
    Warning
} from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import logbookService from '../../services/logbookService';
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
    const [supervisorSignature, setSupervisorSignature] = useState('');
    const [rating, setRating] = useState(5);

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
            setIsLoading(true);
            const storedUser = JSON.parse(localStorage.getItem('user'));

            if (!storedUser || !storedUser.faculty_id) {
                console.error('No faculty_id found');
                setIsLoading(false);
                return;
            }

            // Fetch logbook entries for this supervisor
            const response = await logbookService.getSupervisorEntries(storedUser.faculty_id);

            if (response.success) {
                const entriesList = response.entries || [];

                // Calculate stats
                const totalEntries = entriesList.length;
                const pendingVerification = entriesList.filter(e => e.status === 'pending').length;
                const verifiedEntries = entriesList.filter(e => e.status === 'verified').length;
                const verificationRate = totalEntries > 0 ? Math.round((verifiedEntries / totalEntries) * 100) : 0;

                setLogbookData({
                    totalEntries,
                    pendingVerification,
                    verifiedEntries,
                    verificationRate,
                    entries: entriesList
                });
            } else {
                setLogbookData({
                    totalEntries: 0,
                    pendingVerification: 0,
                    verifiedEntries: 0,
                    verificationRate: 0,
                    entries: []
                });
            }

            setIsLoading(false);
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
        setSupervisorFeedback(entry.supervisor_feedback || '');
        setSupervisorSignature('');
        setRating(5);
        setShowVerifyModal(true);
    };

    const handleSubmitVerification = async () => {
        try {
            if (supervisorFeedback.length < 20) {
                alert('Feedback must be at least 20 characters');
                return;
            }

            if (!supervisorSignature.trim()) {
                alert('Signature is required');
                return;
            }

            const response = await logbookService.verifyEntry(selectedEntry.entry_id, {
                feedback: supervisorFeedback,
                signature: supervisorSignature,
                rating: rating
            });

            if (response.success) {
                alert('Logbook entry verified successfully!');
                setShowVerifyModal(false);
                setSelectedEntry(null);
                setSupervisorFeedback('');
                setSupervisorSignature('');
                fetchLogbookData();
            } else {
                alert(response.error || 'Failed to verify entry');
            }
        } catch (error) {
            console.error('Error verifying entry:', error);
            alert(error.response?.data?.error || 'Failed to verify entry');
        }
    };

    const handleRequestRevision = async () => {
        try {
            if (supervisorFeedback.length < 20) {
                alert('Feedback must be at least 20 characters');
                return;
            }

            const response = await logbookService.requestRevision(selectedEntry.entry_id, supervisorFeedback);

            if (response.success) {
                alert('Revision requested successfully!');
                setShowVerifyModal(false);
                setSelectedEntry(null);
                setSupervisorFeedback('');
                fetchLogbookData();
            } else {
                alert(response.error || 'Failed to request revision');
            }
        } catch (error) {
            console.error('Error requesting revision:', error);
            alert(error.response?.data?.error || 'Failed to request revision');
        }
    };

    const handleRejectEntry = async () => {
        try {
            if (supervisorFeedback.length < 20) {
                alert('Feedback must be at least 20 characters');
                return;
            }

            if (!window.confirm('Are you sure you want to reject this entry?')) {
                return;
            }

            const response = await logbookService.rejectEntry(selectedEntry.entry_id, supervisorFeedback);

            if (response.success) {
                alert('Entry rejected successfully!');
                setShowVerifyModal(false);
                setSelectedEntry(null);
                setSupervisorFeedback('');
                fetchLogbookData();
            } else {
                alert(response.error || 'Failed to reject entry');
            }
        } catch (error) {
            console.error('Error rejecting entry:', error);
            alert(error.response?.data?.error || 'Failed to reject entry');
        }
    };

    const filteredEntries = logbookData?.entries.filter(entry => {
        const matchesStatus = filterStatus === 'all' || entry.status === filterStatus;
        const matchesSearch =
            (entry.project_title && entry.project_title.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (entry.students && entry.students.some(s =>
                (typeof s === 'string' && s.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (s.name && s.name.toLowerCase().includes(searchQuery.toLowerCase()))
            ));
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
                    <button className="nav-item active" onClick={() => navigate('/supervisor/logbook')}>
                        <Book /> <span>Logbook Review</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/progress')}>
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
                            Pending ({logbookData?.entries.filter(e => e.status === 'pending').length})
                        </button>
                        <button
                            className={`filter-btn ${filterStatus === 'verified' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('verified')}
                        >
                            Verified ({logbookData?.entries.filter(e => e.status === 'verified').length})
                        </button>
                    </div>
                </div>

                {/* Entries Timeline */}
                <div className="entries-timeline">
                    {filteredEntries.map((entry, index) => (
                        <motion.div
                            key={entry.entry_id}
                            className="entry-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + index * 0.1 }}
                        >
                            <div className="entry-header">
                                <div className="entry-title-section">
                                    <h3>{entry.project_title || `Group ${entry.group_id}`}</h3>
                                    <div className="entry-meta">
                                        <span className="entry-date">
                                            <Event /> {formatDateOnly(entry.entry_date)}
                                        </span>
                                        <span className="entry-duration">
                                            <AccessTime /> {entry.hours_worked} hours
                                        </span>
                                    </div>
                                </div>
                                <span
                                    className="status-badge"
                                    style={{ background: getStatusColor(entry.status) }}
                                >
                                    {getStatusLabel(entry.status)}
                                </span>
                            </div>

                            <div className="entry-students">
                                <PersonOutline />
                                <span>
                                    {entry.students && entry.students.length > 0
                                        ? entry.students.map(s => typeof s === 'string' ? s : s.name).join(', ')
                                        : 'No students listed'}
                                </span>
                            </div>

                            <div className="entry-content">
                                <div className="entry-section">
                                    <h4>Discussion Summary</h4>
                                    <p>{entry.discussion_summary}</p>
                                </div>

                                <div className="entry-section">
                                    <h4>Tasks Completed</h4>
                                    <p style={{ whiteSpace: 'pre-line' }}>{entry.tasks_completed}</p>
                                </div>

                                <div className="entry-section">
                                    <h4>Next Steps</h4>
                                    <p style={{ whiteSpace: 'pre-line' }}>{entry.next_steps}</p>
                                </div>

                                {entry.supervisor_feedback && (
                                    <div className="entry-section feedback-section">
                                        <h4>Supervisor Feedback</h4>
                                        <p>{entry.supervisor_feedback}</p>
                                        {entry.rating && (
                                            <p>Rating: {'⭐'.repeat(entry.rating)}</p>
                                        )}
                                        {entry.verified_at && (
                                            <span className="verified-date">Verified on {formatDate(entry.verified_at)}</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="entry-actions">
                                {entry.status === 'pending' || entry.status === 'revision_requested' ? (
                                    <button
                                        className="btn-verify"
                                        onClick={() => handleVerifyEntry(entry)}
                                    >
                                        <CheckCircle /> Review Entry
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
                                    <h4>{selectedEntry.project_title || `Group ${selectedEntry.group_id}`}</h4>
                                    <p className="modal-meta">
                                        {formatDateOnly(selectedEntry.entry_date)} • {selectedEntry.hours_worked} hours worked
                                    </p>
                                </div>

                                <div className="modal-section">
                                    <label>Students</label>
                                    <p>
                                        {selectedEntry.students && selectedEntry.students.length > 0
                                            ? selectedEntry.students.map(s => typeof s === 'string' ? s : s.name).join(', ')
                                            : 'No students listed'}
                                    </p>
                                </div>

                                <div className="modal-section">
                                    <label>Discussion Summary</label>
                                    <p>{selectedEntry.discussion_summary}</p>
                                </div>

                                <div className="modal-section">
                                    <label>Tasks Completed</label>
                                    <p style={{ whiteSpace: 'pre-line' }}>{selectedEntry.tasks_completed}</p>
                                </div>

                                <div className="modal-section">
                                    <label>Next Steps</label>
                                    <p style={{ whiteSpace: 'pre-line' }}>{selectedEntry.next_steps}</p>
                                </div>

                                {(selectedEntry.status === 'pending' || selectedEntry.status === 'revision_requested') && (
                                    <>
                                        <div className="modal-section">
                                            <label>Supervisor Feedback * (minimum 20 characters)</label>
                                            <textarea
                                                value={supervisorFeedback}
                                                onChange={(e) => setSupervisorFeedback(e.target.value)}
                                                placeholder="Provide your feedback on this logbook entry..."
                                                rows="4"
                                            />
                                            <small>{supervisorFeedback.length} / 20 characters</small>
                                        </div>

                                        <div className="modal-section">
                                            <label>Digital Signature *</label>
                                            <input
                                                type="text"
                                                value={supervisorSignature}
                                                onChange={(e) => setSupervisorSignature(e.target.value)}
                                                placeholder="Type your full name as signature"
                                            />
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
                                )}

                                {selectedEntry.supervisor_feedback && selectedEntry.status === 'verified' && (
                                    <div className="modal-section feedback-section">
                                        <label>Supervisor Feedback</label>
                                        <p>{selectedEntry.supervisor_feedback}</p>
                                        {selectedEntry.rating && (
                                            <p>Rating: {'⭐'.repeat(selectedEntry.rating)}</p>
                                        )}
                                        {selectedEntry.verified_at && (
                                            <span className="verified-date">Verified on {formatDate(selectedEntry.verified_at)}</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="modal-footer">
                                {(selectedEntry.status === 'pending' || selectedEntry.status === 'revision_requested') ? (
                                    <>
                                        <button
                                            className="btn-cancel"
                                            onClick={() => setShowVerifyModal(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="btn-reject"
                                            onClick={handleRejectEntry}
                                            disabled={supervisorFeedback.length < 20}
                                            style={{ background: '#EF4444', marginRight: '8px' }}
                                        >
                                            <Close /> Reject
                                        </button>
                                        <button
                                            className="btn-revision"
                                            onClick={handleRequestRevision}
                                            disabled={supervisorFeedback.length < 20}
                                            style={{ background: '#F59E0B', marginRight: '8px' }}
                                        >
                                            <Warning /> Request Revision
                                        </button>
                                        <button
                                            className="btn-submit"
                                            onClick={handleSubmitVerification}
                                            disabled={supervisorFeedback.length < 20 || !supervisorSignature.trim()}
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
