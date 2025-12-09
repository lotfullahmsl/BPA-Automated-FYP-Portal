import {
    AccessTime,
    CheckCircle,
    Close,
    Dashboard,
    Description,
    Event,
    Group,
    Logout,
    Menu,
    Notifications,
    PersonOutline,
    RateReview,
    Room,
    Schedule,
    Settings,
    SupervisorAccount,
    Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import defenseEvaluationService from '../../services/defenseEvaluationService';
import './AssignedDefenses.css';

const AssignedDefenses = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [defenses, setDefenses] = useState([]);
    const [filteredDefenses, setFilteredDefenses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedDefense, setSelectedDefense] = useState(null);

    const defenseTypes = {
        'proposal': { label: 'Proposal Defense', color: '#8B5CF6', weight: 10 },
        'srs': { label: 'SRS Defense', color: '#EC4899', weight: 10 },
        'initial': { label: 'Initial Defense', color: '#3B82F6', weight: 10 },
        'midterm': { label: 'Midterm Defense', color: '#F59E0B', weight: 15 },
        'final': { label: 'Final Defense', color: '#10B981', weight: 25 },
        'thesis': { label: 'Thesis Evaluation', color: '#6366F1', weight: 10 }
    };

    const statusColors = {
        'scheduled': '#3B82F6',
        'completed': '#10B981',
        'cancelled': '#EF4444',
        'rescheduled': '#F59E0B'
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchDefenses();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        filterDefenses();
    }, [activeFilter, defenses]);

    const fetchDefenses = async () => {
        try {
            setIsLoading(true);

            const response = await defenseEvaluationService.getAssignedDefenses();

            if (response.success) {
                // Check evaluation status for each defense
                const defensesWithEvalStatus = await Promise.all(
                    response.defenses.map(async (defense) => {
                        try {
                            const evalResponse = await defenseEvaluationService.getMyEvaluation(
                                defense.defense_id
                            );
                            return {
                                ...defense,
                                role: defense.my_role || 'member', // Map my_role to role for UI
                                has_evaluated: !!evalResponse.evaluation
                            };
                        } catch (error) {
                            return {
                                ...defense,
                                role: defense.my_role || 'member', // Map my_role to role for UI
                                has_evaluated: false
                            };
                        }
                    })
                );

                setDefenses(defensesWithEvalStatus);
            } else {
                console.error('Failed to fetch defenses:', response.error);
                setDefenses([]);
            }

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching defenses:', error);
            setDefenses([]);
            setIsLoading(false);
        }
    };

    const filterDefenses = () => {
        let filtered = [...defenses];

        switch (activeFilter) {
            case 'upcoming':
                filtered = filtered.filter(d => d.status === 'scheduled' && new Date(d.defense_date) >= new Date());
                break;
            case 'completed':
                filtered = filtered.filter(d => d.status === 'completed');
                break;
            case 'pending_evaluation':
                filtered = filtered.filter(d => d.status === 'completed' && !d.has_evaluated);
                break;
            case 'chair':
                filtered = filtered.filter(d => d.role === 'chair');
                break;
            default:
                break;
        }

        setFilteredDefenses(filtered);
    };

    const handleInvitationResponse = async (defense, response) => {
        try {
            // Find the panel_member_id for this defense
            const result = await defenseEvaluationService.respondToInvitation(
                defense.panel_member_id || defense.defense_id, // Use panel_member_id if available
                response
            );

            if (result.success) {
                alert(`Invitation ${response} successfully!`);
                // Refresh defenses list
                fetchDefenses();
            } else {
                alert(result.error || `Failed to ${response} invitation`);
            }
        } catch (error) {
            console.error('Error responding to invitation:', error);
            alert(`Failed to ${response} invitation. Please try again.`);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getDefenseTypeColor = (type) => {
        return defenseTypes[type]?.color || '#64748B';
    };

    const getStatusColor = (status) => {
        return statusColors[status] || '#64748B';
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading defenses...</p>
            </div>
        );
    }

    return (
        <div className="assigned-defenses">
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
                        >
                            <PersonOutline />
                        </motion.button>

                        {showAccountDropdown && (
                            <motion.div
                                className="account-dropdown"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <button onClick={() => navigate('/panel/profile')}>
                                    <PersonOutline /> Profile
                                </button>
                                <button onClick={() => navigate('/panel/settings')}>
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

            <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-profile">
                    <div className="profile-avatar">
                        <SupervisorAccount />
                    </div>
                    <div className="profile-info">
                        <h3>{user?.first_name} {user?.last_name}</h3>
                        <p>{user?.email}</p>
                        <span className="profile-role">Panel Member</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <button className="nav-item" onClick={() => navigate('/panel/dashboard')}>
                        <Dashboard /> <span>Dashboard</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/panel/defenses')}>
                        <Event /> <span>Assigned Defenses</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/panel/evaluations')}>
                        <RateReview /> <span>Evaluations</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/panel/proposals')}>
                        <Description /> <span>Proposal Reviews</span>
                    </button>
                </nav>
            </aside>

            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
            )}

            <main className="dashboard-main">
                <div className="page-header-wrapper">
                    <div className="page-header-content">
                        <h2>Assigned Defenses</h2>
                        <p>View and manage your assigned defense sessions</p>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="filter-bar">
                    <button
                        className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('all')}
                    >
                        All Defenses ({defenses.length})
                    </button>
                    <button
                        className={`filter-btn ${activeFilter === 'upcoming' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('upcoming')}
                    >
                        Upcoming ({defenses.filter(d => d.status === 'scheduled').length})
                    </button>
                    <button
                        className={`filter-btn ${activeFilter === 'completed' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('completed')}
                    >
                        Completed ({defenses.filter(d => d.status === 'completed').length})
                    </button>
                    <button
                        className={`filter-btn ${activeFilter === 'pending_evaluation' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('pending_evaluation')}
                    >
                        Pending Evaluation ({defenses.filter(d => d.status === 'completed' && !d.has_evaluated).length})
                    </button>
                    <button
                        className={`filter-btn ${activeFilter === 'chair' ? 'active' : ''}`}
                        onClick={() => setActiveFilter('chair')}
                    >
                        As Chair ({defenses.filter(d => d.role === 'chair').length})
                    </button>
                </div>

                {/* Defenses List */}
                <div className="defenses-grid">
                    {filteredDefenses.map((defense) => (
                        <motion.div
                            key={defense.defense_id}
                            className="defense-card"
                            style={{ borderLeftColor: getDefenseTypeColor(defense.defense_type) }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="defense-card-header">
                                <div className="header-badges">
                                    <span
                                        className="defense-type-badge"
                                        style={{ background: getDefenseTypeColor(defense.defense_type) }}
                                    >
                                        {defenseTypes[defense.defense_type]?.label}
                                    </span>
                                    <span className="role-badge" style={{ background: defense.role === 'chair' ? '#8B5CF6' : '#3B82F6' }}>
                                        {defense.role === 'chair' ? 'Chair' : 'Member'}
                                    </span>
                                </div>
                                <span
                                    className="status-badge"
                                    style={{ background: getStatusColor(defense.status) }}
                                >
                                    {defense.status.charAt(0).toUpperCase() + defense.status.slice(1)}
                                </span>
                            </div>

                            <div className="defense-card-body">
                                <h3>{defense.title}</h3>

                                <div className="defense-info-grid">
                                    <div className="info-item">
                                        <Event />
                                        <span>{formatDate(defense.defense_date)} at {defense.defense_time}</span>
                                    </div>
                                    <div className="info-item">
                                        <Room />
                                        <span>{defense.location}</span>
                                    </div>
                                    <div className="info-item">
                                        <Schedule />
                                        <span>{defense.duration_minutes} minutes</span>
                                    </div>
                                    <div className="info-item">
                                        <SupervisorAccount />
                                        <span>{defense.panel_count} panel members</span>
                                    </div>
                                </div>

                                <div className="students-section">
                                    <h4><Group /> Students</h4>
                                    <div className="students-list">
                                        {defense.students.map((student, index) => (
                                            <div key={index} className="student-item">
                                                <span className="student-name">{student.name}</span>
                                                <span className="student-reg">{student.registration}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {defense.status === 'completed' && defense.average_score && (
                                    <div className="result-section">
                                        <div className="result-item">
                                            <span className="result-label">Result:</span>
                                            <span className={`result-value ${defense.result}`}>
                                                {defense.result?.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="result-item">
                                            <span className="result-label">Average Score:</span>
                                            <span className="result-value">{defense.average_score}/100</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="defense-card-actions">
                                {defense.invitation_status === 'pending' && (
                                    <>
                                        <button
                                            className="btn-success"
                                            onClick={() => handleInvitationResponse(defense, 'accepted')}
                                        >
                                            <CheckCircle /> Accept
                                        </button>
                                        <button
                                            className="btn-danger"
                                            onClick={() => handleInvitationResponse(defense, 'declined')}
                                        >
                                            <Close /> Decline
                                        </button>
                                    </>
                                )}
                                {defense.invitation_status === 'accepted' && (
                                    <>
                                        <button
                                            className="btn-secondary"
                                            onClick={() => {
                                                setSelectedDefense(defense);
                                                setShowDetailsModal(true);
                                            }}
                                        >
                                            <Visibility /> View Details
                                        </button>
                                        {defense.status === 'completed' && !defense.has_evaluated && (
                                            <button
                                                className="btn-primary"
                                                onClick={() => navigate(`/panel/evaluations/${defense.defense_id}`)}
                                            >
                                                <RateReview /> Submit Evaluation
                                            </button>
                                        )}
                                        {defense.has_evaluated && (
                                            <button
                                                className="btn-success"
                                                disabled
                                            >
                                                <CheckCircle /> Evaluated
                                            </button>
                                        )}
                                    </>
                                )}
                                {defense.invitation_status === 'declined' && (
                                    <button className="btn-danger" disabled>
                                        Declined
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filteredDefenses.length === 0 && (
                    <div className="empty-state">
                        <Event style={{ fontSize: 64, color: '#CBD5E1' }} />
                        <h3>No defenses found</h3>
                        <p>No defenses match the selected filter</p>
                    </div>
                )}
            </main>

            {/* Defense Details Modal */}
            {showDetailsModal && selectedDefense && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <motion.div
                        className="modal-content modal-large"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Defense Details</h3>
                            <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="detail-section">
                                <h4>{selectedDefense.title}</h4>
                                <div className="detail-badges">
                                    <span
                                        className="defense-type-badge"
                                        style={{ background: getDefenseTypeColor(selectedDefense.defense_type) }}
                                    >
                                        {defenseTypes[selectedDefense.defense_type]?.label}
                                    </span>
                                    <span className="role-badge" style={{ background: selectedDefense.role === 'chair' ? '#8B5CF6' : '#3B82F6' }}>
                                        {selectedDefense.role === 'chair' ? 'Panel Chair' : 'Panel Member'}
                                    </span>
                                </div>
                            </div>

                            <div className="detail-grid">
                                <div className="detail-item">
                                    <span className="detail-label">Date & Time</span>
                                    <span className="detail-value">
                                        {formatDate(selectedDefense.defense_date)} at {selectedDefense.defense_time}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Location</span>
                                    <span className="detail-value">{selectedDefense.location}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Duration</span>
                                    <span className="detail-value">{selectedDefense.duration_minutes} minutes</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Status</span>
                                    <span className="detail-value">{selectedDefense.status}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="detail-label">Panel Members</span>
                                    <span className="detail-value">{selectedDefense.panel_count}</span>
                                </div>
                                {selectedDefense.weight_percentage && (
                                    <div className="detail-item">
                                        <span className="detail-label">Weight</span>
                                        <span className="detail-value">{selectedDefense.weight_percentage}%</span>
                                    </div>
                                )}
                            </div>

                            <div className="detail-section">
                                <h4>Students</h4>
                                <div className="students-detail-list">
                                    {selectedDefense.students.map((student, index) => (
                                        <div key={index} className="student-detail-item">
                                            <span className="student-name">{student.name}</span>
                                            <span className="student-reg">{student.registration}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {selectedDefense.status === 'completed' && selectedDefense.average_score && (
                                <div className="detail-section">
                                    <h4>Results</h4>
                                    <div className="result-detail">
                                        <div className="result-item-large">
                                            <span className="result-label">Result:</span>
                                            <span className={`result-value-large ${selectedDefense.result}`}>
                                                {selectedDefense.result?.toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="result-item-large">
                                            <span className="result-label">Average Score:</span>
                                            <span className="result-value-large">{selectedDefense.average_score}/100</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowDetailsModal(false)}>
                                Close
                            </button>
                            {selectedDefense.status === 'completed' && !selectedDefense.has_evaluated && (
                                <button
                                    className="btn-primary"
                                    onClick={() => {
                                        setShowDetailsModal(false);
                                        navigate(`/panel/evaluations/${selectedDefense.defense_id}`);
                                    }}
                                >
                                    <RateReview /> Submit Evaluation
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AssignedDefenses;
