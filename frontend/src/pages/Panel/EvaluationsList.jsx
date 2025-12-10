import {
    AccessTime,
    Assignment,
    CheckCircle,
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
    Settings,
    SupervisorAccount
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import defenseEvaluationService from '../../services/defenseEvaluationService';
import './EvaluationsList.css';

const EvaluationsList = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [evaluations, setEvaluations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');

    const defenseTypes = {
        'proposal': { label: 'Proposal Defense', color: '#8B5CF6' },
        'initial': { label: 'Initial Defense', color: '#3B82F6' },
        'midterm': { label: 'Midterm Defense', color: '#F59E0B' },
        'final': { label: 'Final Defense', color: '#10B981' }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        // Fetch evaluations
        fetchPendingEvaluations();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchPendingEvaluations = async () => {
        try {
            // Get all assigned defenses
            const response = await defenseEvaluationService.getAssignedDefenses();

            if (response.success) {
                // Filter for completed defenses and check evaluation status
                const completedDefenses = response.defenses.filter(defense => defense.status === 'completed');

                // Check evaluation status for each completed defense
                const pendingEvaluations = await Promise.all(
                    completedDefenses.map(async (defense) => {
                        try {
                            const evalResponse = await defenseEvaluationService.getMyEvaluation(
                                defense.defense_id
                            );

                            // Only include if not yet evaluated
                            if (!evalResponse.evaluation) {
                                return {
                                    defense_id: defense.defense_id,
                                    proposal_id: defense.proposal?.proposal_id,
                                    group_id: defense.group_id,
                                    title: defense.proposal?.title || 'Untitled Project',
                                    defense_type: defense.defense_type,
                                    defense_date: defense.defense_date,
                                    defense_time: defense.defense_time,
                                    location: defense.location,
                                    duration_minutes: defense.duration_minutes,
                                    status: defense.status,
                                    role: defense.my_role || 'member',
                                    students: defense.students || [],
                                    has_evaluated: false
                                };
                            }
                            return null;
                        } catch (error) {
                            // If error checking evaluation, assume not evaluated yet
                            return {
                                defense_id: defense.defense_id,
                                proposal_id: defense.proposal?.proposal_id,
                                group_id: defense.group_id,
                                title: defense.proposal?.title || 'Untitled Project',
                                defense_type: defense.defense_type,
                                defense_date: defense.defense_date,
                                defense_time: defense.defense_time,
                                location: defense.location,
                                duration_minutes: defense.duration_minutes,
                                status: defense.status,
                                role: defense.my_role || 'member',
                                students: defense.students || [],
                                has_evaluated: false
                            };
                        }
                    })
                );

                // Filter out null values (already evaluated defenses)
                const actualPendingEvaluations = pendingEvaluations.filter(evaluation => evaluation !== null);
                setEvaluations(actualPendingEvaluations);
            }
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching evaluations:', error);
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
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading evaluations...</p>
            </div>
        );
    }

    return (
        <div className="evaluations-list">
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
                    <button className="nav-item" onClick={() => navigate('/panel/defenses')}>
                        <Event /> <span>Assigned Defenses</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/panel/evaluations')}>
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
                        <h2>Pending Evaluations</h2>
                        <p>Submit evaluations for completed defense sessions</p>
                    </div>
                </div>

                {/* Evaluations Grid */}
                <div className="evaluations-grid">
                    {evaluations.map((evaluation) => (
                        <motion.div
                            key={evaluation.defense_id}
                            className="evaluation-card"
                            style={{ borderLeftColor: getDefenseTypeColor(evaluation.defense_type) }}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="evaluation-card-header">
                                <div className="header-badges">
                                    <span
                                        className="defense-type-badge"
                                        style={{ background: getDefenseTypeColor(evaluation.defense_type) }}
                                    >
                                        {defenseTypes[evaluation.defense_type]?.label}
                                    </span>
                                    <span className="role-badge" style={{ background: evaluation.role === 'chair' ? '#8B5CF6' : '#3B82F6' }}>
                                        {evaluation.role === 'chair' ? 'Chair' : 'Member'}
                                    </span>
                                </div>
                                <span className="status-badge pending">
                                    <Assignment /> Pending
                                </span>
                            </div>

                            <div className="evaluation-card-body">
                                <h3>{evaluation.title}</h3>

                                <div className="evaluation-info-grid">
                                    <div className="info-item">
                                        <Event />
                                        <span>{formatDate(evaluation.defense_date)} at {evaluation.defense_time}</span>
                                    </div>
                                    <div className="info-item">
                                        <Room />
                                        <span>{evaluation.location}</span>
                                    </div>
                                </div>

                                <div className="students-section">
                                    <h4><Group /> Students</h4>
                                    <div className="students-list">
                                        {evaluation.students.map((student, index) => (
                                            <div key={index} className="student-item">
                                                <span className="student-name">{student.name}</span>
                                                <span className="student-reg">{student.registration}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="evaluation-card-actions">
                                <button
                                    className="btn-evaluate"
                                    onClick={() => navigate(`/panel/evaluate/${evaluation.defense_id}`)}
                                >
                                    <RateReview /> Submit Evaluation
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {evaluations.length === 0 && (
                    <div className="empty-state">
                        <CheckCircle style={{ fontSize: 64, color: '#10B981' }} />
                        <h3>All Caught Up!</h3>
                        <p>You have completed all your defense evaluations</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default EvaluationsList;
