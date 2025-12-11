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
    RateReview,
    Room,
    Settings,
    SupervisorAccount,
    TrendingUp,
    Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import defenseEvaluationService from '../../services/defenseEvaluationService';
import defenseService from '../../services/defenseService';
import './DefenseEvaluations.css';

const DefenseEvaluations = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [defenses, setDefenses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [selectedDefense, setSelectedDefense] = useState(null);
    const [defenseDetails, setDefenseDetails] = useState(null);

    const defenseTypes = {
        'proposal': { label: 'Proposal Defense', color: '#8B5CF6' },
        'srs': { label: 'SRS Defense', color: '#EC4899' },
        'initial': { label: 'Initial Defense', color: '#3B82F6' },
        'midterm': { label: 'Midterm Defense', color: '#F59E0B' },
        'final': { label: 'Final Defense', color: '#10B981' },
        'thesis': { label: 'Thesis Evaluation', color: '#6366F1' }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchDefenseAssignments();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchDefenseAssignments = async () => {
        try {
            const response = await defenseEvaluationService.getAssignedDefenses();

            if (response.success) {
                // Check evaluation status for each defense
                const defensesWithStatus = await Promise.all(
                    response.defenses.map(async (defense) => {
                        try {
                            const evalResponse = await defenseEvaluationService.getMyEvaluation(
                                defense.defense_id
                            );
                            return {
                                ...defense,
                                role: defense.my_role || 'member',
                                has_evaluated: !!evalResponse.evaluation
                            };
                        } catch (error) {
                            return {
                                ...defense,
                                role: defense.my_role || 'member',
                                has_evaluated: false
                            };
                        }
                    })
                );

                setDefenses(defensesWithStatus);
            }
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching defense assignments:', error);
            setIsLoading(false);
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

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleInvitationResponse = async (defense, response) => {
        try {
            const result = await defenseEvaluationService.respondToInvitation(
                defense.panel_member_id || defense.defense_id,
                response
            );

            if (result.success) {
                alert(`Invitation ${response} successfully!`);
                fetchDefenseAssignments();
            } else {
                alert(result.error || `Failed to ${response} invitation`);
            }
        } catch (error) {
            console.error('Error responding to invitation:', error);
            alert(`Failed to ${response} invitation. Please try again.`);
        }
    };

    const getStatusBadge = (defense) => {
        if (defense.status === 'completed') {
            return <span className="status-badge completed"><CheckCircle /> Completed</span>;
        } else if (defense.status === 'scheduled') {
            return <span className="status-badge scheduled"><Event /> Scheduled</span>;
        }
        return <span className="status-badge">{defense.status}</span>;
    };

    const handleViewDetails = async (defense) => {
        try {
            setSelectedDefense(defense);
            setShowDetailsModal(true);

            // Fetch detailed defense information including panel members
            const response = await defenseService.getDefenseDetails(defense.defense_id);

            if (response.success) {
                setDefenseDetails(response.defense);
            } else {
                setDefenseDetails(null);
            }
        } catch (error) {
            console.error('Error fetching defense details:', error);
            setDefenseDetails(null);
        }
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading defense assignments...</p>
            </div>
        );
    }

    return (
        <div className="defense-evaluations">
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

            <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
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
                    <button className="nav-item" onClick={() => navigate('/supervisor/progress')}>
                        <TrendingUp /> <span>Progress Review</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/supervisor/defense-evaluations')}>
                        <RateReview /> <span>Defense Evaluations</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
                        <Assignment /> <span>Proposal Evaluations</span>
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

            <main className="dashboard-main">
                <div className="page-header-wrapper">
                    <div className="page-header-content">
                        <h2>Defense Panel Assignments</h2>
                        <p>Defenses where you are assigned as a panel member</p>
                    </div>
                </div>

                <div className="defenses-grid">
                    {defenses.map((defense) => (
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
                                        {defenseTypes[defense.defense_type]?.label || defense.defense_type?.toUpperCase()}
                                    </span>
                                    <span
                                        className="role-badge"
                                        style={{ background: defense.role === 'chair' ? '#8B5CF6' : '#3B82F6' }}
                                    >
                                        {defense.role === 'chair' ? 'Panel Chair' : 'Panel Member'}
                                    </span>
                                </div>
                                {getStatusBadge(defense)}
                            </div>

                            <div className="defense-card-body">
                                <h3>{defense.proposal?.title || 'Untitled Project'}</h3>

                                <div className="defense-info-grid">
                                    <div className="info-item">
                                        <Event />
                                        <span>{formatDate(defense.defense_date)} at {defense.defense_time}</span>
                                    </div>
                                    <div className="info-item">
                                        <Room />
                                        <span>{defense.location}</span>
                                    </div>
                                </div>

                                <div className="students-section">
                                    <h4><Group /> Students</h4>
                                    <div className="students-list">
                                        {defense.students?.map((student, index) => (
                                            <div key={index} className="student-item">
                                                <span className="student-name">{student.name}</span>
                                                <span className="student-reg">{student.registration}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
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
                                            className="btn-view"
                                            onClick={() => handleViewDetails(defense)}
                                        >
                                            <Visibility /> View Details
                                        </button>
                                        {((defense.status === 'completed' || defense.defense_type === 'srs') && !defense.has_evaluated) && (
                                            <button
                                                className="btn-evaluate"
                                                onClick={() => navigate(`/supervisor/evaluate-defense/${defense.defense_id}`)}
                                            >
                                                <RateReview /> Submit Evaluation
                                            </button>
                                        )}
                                        {defense.has_evaluated && (
                                            <button className="btn-success" disabled>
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

                {defenses.length === 0 && (
                    <div className="empty-state">
                        <CheckCircle style={{ fontSize: 64, color: '#10B981' }} />
                        <h3>No Defense Assignments</h3>
                        <p>You are not currently assigned to any defense panels</p>
                    </div>
                )}
            </main>

            {/* View Details Modal */}
            {showDetailsModal && selectedDefense && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <motion.div
                        className="modal-content details-modal"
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
                            {/* Defense Information */}
                            <div className="details-section">
                                <h4>Defense Information</h4>
                                <div className="details-grid">
                                    <div className="detail-item">
                                        <span className="label">Project Title:</span>
                                        <span className="value">{selectedDefense.proposal?.title || 'Untitled Project'}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">Group:</span>
                                        <span className="value">Group {selectedDefense.proposal?.group_id}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">Defense Type:</span>
                                        <span className="value">
                                            <span
                                                className="defense-type-badge small"
                                                style={{ background: getDefenseTypeColor(selectedDefense.defense_type) }}
                                            >
                                                {defenseTypes[selectedDefense.defense_type]?.label || selectedDefense.defense_type?.toUpperCase()}
                                            </span>
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">Date & Time:</span>
                                        <span className="value">
                                            {formatDate(selectedDefense.defense_date)} at {selectedDefense.defense_time}
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">Location:</span>
                                        <span className="value">{selectedDefense.location}</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">Duration:</span>
                                        <span className="value">{selectedDefense.duration_minutes} minutes</span>
                                    </div>
                                    <div className="detail-item">
                                        <span className="label">Status:</span>
                                        <span className="value">
                                            <span className={`status-badge ${selectedDefense.status}`}>
                                                {selectedDefense.status === 'completed' ? 'Completed' : 'Scheduled'}
                                            </span>
                                        </span>
                                    </div>
                                    {selectedDefense.result && (
                                        <div className="detail-item">
                                            <span className="label">Result:</span>
                                            <span className="value">
                                                <span className={`result-badge ${selectedDefense.result}`}>
                                                    {selectedDefense.result === 'pass' ? '✓ PASS' : '✗ FAIL'}
                                                </span>
                                                <span className="result-score">{selectedDefense.average_score}/100</span>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Panel Members */}
                            {defenseDetails && defenseDetails.panel_members && defenseDetails.panel_members.length > 0 && (
                                <div className="details-section">
                                    <h4>Panel Members</h4>
                                    <div className="panel-members-list">
                                        {defenseDetails.panel_members.map((member, index) => (
                                            <div key={index} className="panel-member-card">
                                                <div className="member-info">
                                                    <h5>{member.name}</h5>
                                                    <p className="member-designation">{member.designation}</p>
                                                    <span className="member-role">{member.role || 'Panel Member'}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Students Information */}
                            {selectedDefense.students && selectedDefense.students.length > 0 && (
                                <div className="details-section">
                                    <h4>Group Members</h4>
                                    <div className="students-list">
                                        {selectedDefense.students.map((student, index) => (
                                            <div key={index} className="student-card">
                                                <div className="student-info">
                                                    <h5>{student.name}</h5>
                                                    <p>{student.registration}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* No panel members message */}
                            {(!defenseDetails || !defenseDetails.panel_members || defenseDetails.panel_members.length === 0) && (
                                <div className="details-section">
                                    <div className="no-evaluations">
                                        <SupervisorAccount style={{ fontSize: 48, color: '#CBD5E1' }} />
                                        <h4>No Panel Members Assigned</h4>
                                        <p>Panel members haven't been assigned to this defense yet.</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button className="btn-primary" onClick={() => setShowDetailsModal(false)}>
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default DefenseEvaluations;
