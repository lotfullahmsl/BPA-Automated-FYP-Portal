import {
    AccessTime,
    Assignment,
    CheckCircle,
    Dashboard,
    Description,
    Event,
    Logout,
    Menu,
    Notifications,
    PersonOutline,
    RateReview,
    Schedule,
    Settings,
    SupervisorAccount,
    Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import './PanelDashboard.css';

const PanelDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [statistics, setStatistics] = useState(null);
    const [upcomingDefenses, setUpcomingDefenses] = useState([]);
    const [pendingEvaluations, setPendingEvaluations] = useState([]);
    const [recentActivity, setRecentActivity] = useState([]);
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

        fetchDashboardData();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');

            if (!token) {
                setIsLoading(false);
                return;
            }

            const headers = {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            console.log('Fetching panel dashboard data...');

            // Fetch defenses assigned to this panel member
            const defensesRes = await fetch('http://localhost:5000/api/defenses/my-defenses', { headers });

            if (!defensesRes.ok) {
                console.error('Defenses API Error:', defensesRes.status, defensesRes.statusText);
                const errorText = await defensesRes.text();
                console.error('Error response:', errorText);
            }

            const defensesData = defensesRes.ok ? await defensesRes.json() : null;

            console.log('Defenses API Response:', defensesData);

            if (!defensesData || !defensesData.success) {
                console.error('Failed to fetch defenses:', defensesData?.error || 'Unknown error');
            }

            const defenses = (defensesData?.defenses || []).map(d => ({
                ...d,
                role: d.my_role || 'member' // Map my_role to role for UI
            }));

            console.log('Processed defenses:', defenses);

            // Calculate statistics
            const now = new Date();

            // Filter upcoming defenses (all scheduled defenses, regardless of invitation status for now)
            const upcomingDefensesList = defenses
                .filter(d => {
                    if (!d.defense_date) return false;

                    const defenseDateTime = new Date(`${d.defense_date} ${d.defense_time || '00:00'}`);
                    const isUpcoming = defenseDateTime > now;
                    const isScheduled = d.status === 'scheduled';

                    console.log('Defense Filter:', {
                        title: d.proposal?.title,
                        date: d.defense_date,
                        time: d.defense_time,
                        status: d.status,
                        invitation_status: d.invitation_status,
                        isUpcoming,
                        isScheduled
                    });

                    return isUpcoming && isScheduled;
                })
                .sort((a, b) => {
                    const dateA = new Date(`${a.defense_date} ${a.defense_time || '00:00'}`);
                    const dateB = new Date(`${b.defense_date} ${b.defense_time || '00:00'}`);
                    return dateA - dateB;
                })
                .slice(0, 5);

            // Pending evaluations (completed defenses that haven't been evaluated yet)
            const pendingEvaluationsList = defenses
                .filter(d => {
                    const isCompleted = d.status === 'completed';
                    const needsEvaluation = !d.has_evaluated; // This should come from backend

                    console.log('Evaluation Filter:', {
                        title: d.proposal?.title,
                        status: d.status,
                        has_evaluated: d.has_evaluated,
                        isCompleted,
                        needsEvaluation
                    });

                    return isCompleted && needsEvaluation;
                })
                .slice(0, 5);

            // Recent activity based on defenses
            const recentActivityList = [];

            // Add completed evaluations to activity
            defenses
                .filter(d => d.has_evaluated)
                .slice(0, 3)
                .forEach(d => {
                    const title = d.proposal?.title || 'Unknown Project';
                    recentActivityList.push({
                        type: 'evaluation_submitted',
                        message: `Evaluation submitted for "${title}"`,
                        time: 'Recently',
                        icon: 'success'
                    });
                });

            // Add new assignments to activity
            defenses
                .filter(d => d.invitation_status === 'pending')
                .slice(0, 2)
                .forEach(d => {
                    const title = d.proposal?.title || 'Unknown Project';
                    recentActivityList.push({
                        type: 'defense_assigned',
                        message: `Assigned to defense panel for "${title}"`,
                        time: 'Recently',
                        icon: 'info'
                    });
                });

            console.log('Final Results:', {
                totalDefenses: defenses.length,
                upcomingDefenses: upcomingDefensesList.length,
                pendingEvaluations: pendingEvaluationsList.length,
                recentActivity: recentActivityList.length
            });

            setStatistics({
                total_defenses: defenses.length,
                completed_evaluations: defenses.filter(d => d.has_evaluated).length,
                pending_evaluations: pendingEvaluationsList.length,
                upcoming_defenses: upcomingDefensesList.length
            });

            setUpcomingDefenses(upcomingDefensesList);
            setPendingEvaluations(pendingEvaluationsList);
            setRecentActivity(recentActivityList);
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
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
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="panel-dashboard">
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
                    <button className="nav-item active" onClick={() => navigate('/panel/dashboard')}>
                        <Dashboard /> <span>Dashboard</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/panel/defenses')}>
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
                <div className="dashboard-welcome">
                    <h2>Welcome back, {user?.first_name} {user?.last_name}!</h2>
                    <p>Here's your panel member overview</p>
                </div>

                {/* Statistics Cards */}
                {statistics && (
                    <div className="stats-grid">
                        <motion.div
                            className="stat-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #1E3A8A)' }}>
                                <Event />
                            </div>
                            <div className="stat-content">
                                <h3>Total Defenses</h3>
                                <div className="stat-value">{statistics.total_defenses}</div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                                <CheckCircle />
                            </div>
                            <div className="stat-content">
                                <h3>Completed</h3>
                                <div className="stat-value">{statistics.completed_evaluations}</div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
                                <Assignment />
                            </div>
                            <div className="stat-content">
                                <h3>Pending</h3>
                                <div className="stat-value">{statistics.pending_evaluations}</div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' }}>
                                <Schedule />
                            </div>
                            <div className="stat-content">
                                <h3>Upcoming</h3>
                                <div className="stat-value">{statistics.upcoming_defenses}</div>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Dashboard Grid */}
                <div className="dashboard-grid">
                    {/* Upcoming Defenses */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3><Event /> Upcoming Defenses</h3>
                        </div>
                        <div className="card-body">
                            {upcomingDefenses.length > 0 ? (
                                <div className="defenses-list">
                                    {upcomingDefenses.map((defense) => (
                                        <motion.div
                                            key={defense.defense_id}
                                            className="defense-item"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                        >
                                            <div className="defense-header">
                                                <span
                                                    className="defense-type-badge"
                                                    style={{ background: getDefenseTypeColor(defense.defense_type) }}
                                                >
                                                    {defenseTypes[defense.defense_type]?.label}
                                                </span>
                                                <span className="defense-role">{defense.role === 'chair' ? 'Chair' : 'Member'}</span>
                                            </div>
                                            <h4>{defense.proposal?.title || 'Unknown Project'}</h4>
                                            <div className="defense-details">
                                                <span><Event /> {formatDate(defense.defense_date)} at {defense.defense_time}</span>
                                                <span>📍 {defense.location}</span>
                                            </div>
                                            <button
                                                className="btn-view"
                                                onClick={() => navigate('/panel/defenses')}
                                            >
                                                <Visibility /> View All Defenses
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state-small">
                                    <p>No upcoming defenses</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Recent Activity (moved to smaller section) */}
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h3><Notifications /> Recent Activity</h3>
                        </div>
                        <div className="card-body">
                            {recentActivity.length > 0 ? (
                                <ul className="activity-list">
                                    {recentActivity.map((activity, index) => (
                                        <motion.li
                                            key={index}
                                            className={`activity-item ${activity.icon}`}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            <div className="activity-icon">
                                                {activity.icon === 'success' ? <CheckCircle /> : <Event />}
                                            </div>
                                            <div className="activity-content">
                                                <p className="activity-message">{activity.message}</p>
                                                <span className="activity-time">{activity.time}</span>
                                            </div>
                                        </motion.li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="empty-state-small">
                                    <p>No recent activity</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Pending Evaluations (moved to full-width section) */}
                    <div className="dashboard-card full-width">
                        <div className="card-header">
                            <h3><Assignment /> Pending Evaluations</h3>
                        </div>
                        <div className="card-body">
                            {pendingEvaluations.length > 0 ? (
                                <div className="evaluations-list">
                                    {pendingEvaluations.map((evaluation) => (
                                        <motion.div
                                            key={evaluation.defense_id}
                                            className="evaluation-item"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                        >
                                            <div className="evaluation-header">
                                                <span
                                                    className="defense-type-badge"
                                                    style={{ background: getDefenseTypeColor(evaluation.defense_type) }}
                                                >
                                                    {defenseTypes[evaluation.defense_type]?.label}
                                                </span>
                                            </div>
                                            <h4>{evaluation.proposal?.title || 'Unknown Project'}</h4>
                                            <p className="evaluation-date">Defense Date: {formatDate(evaluation.defense_date)}</p>
                                            <button
                                                className="btn-evaluate"
                                                onClick={() => navigate(`/panel/evaluations/${evaluation.defense_id}`)}
                                            >
                                                <RateReview /> Submit Evaluation
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-state-small">
                                    <p>No pending evaluations</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PanelDashboard;
