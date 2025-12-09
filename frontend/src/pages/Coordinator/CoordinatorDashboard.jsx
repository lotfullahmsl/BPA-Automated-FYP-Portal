import {
    AccessTime,
    Assignment,
    BarChart,
    Dashboard,
    Description,
    Event,
    Folder,
    Group,
    Logout,
    Menu,
    Notifications,
    PersonOutline,
    Settings,
    SupervisorAccount,
    TrendingUp
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './CoordinatorDashboard.css';

const CoordinatorDashboard = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');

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

            // Fetch all proposals
            const proposalsRes = await fetch('http://localhost:5000/api/coordinator/proposals', { headers });
            const proposalsData = proposalsRes.ok ? await proposalsRes.json() : null;

            // Fetch available faculty
            const facultyRes = await fetch('http://localhost:5000/api/supervision/available-faculty', { headers });
            const facultyData = facultyRes.ok ? await facultyRes.json() : null;

            // Fetch unassigned groups
            const unassignedRes = await fetch('http://localhost:5000/api/supervision/unassigned-groups', { headers });
            const unassignedData = unassignedRes.ok ? await unassignedRes.json() : null;

            const proposals = proposalsData?.proposals || [];
            const faculty = facultyData?.faculty || [];
            const unassignedGroups = unassignedData?.groups || [];

            // Calculate statistics
            const totalProposals = proposals.length;
            const submittedProposals = proposals.filter(p => p.status === 'submitted').length;
            const underReviewProposals = proposals.filter(p => p.status === 'under_review').length;
            const approvedProposals = proposals.filter(p => p.status === 'approved').length;
            const rejectedProposals = proposals.filter(p => p.status === 'rejected').length;

            // Calculate total students from proposals
            const totalStudents = proposals.reduce((sum, p) => sum + (p.students?.length || 0), 0);

            // Calculate total groups (proposals + unassigned)
            const totalGroups = proposals.length + unassignedGroups.length;

            // Faculty statistics
            const totalSupervisors = faculty.length;
            const activeSupervisors = faculty.filter(f => f.current_load > 0).length;
            const totalLoad = faculty.reduce((sum, f) => sum + f.current_load, 0);
            const averageGroupsPerSupervisor = activeSupervisors > 0
                ? (totalLoad / activeSupervisors).toFixed(1)
                : 0;

            // Defense statistics (placeholder - would need defense API)
            const totalDefenses = 0;
            const scheduledDefenses = 0;
            const completedDefenses = 0;

            // Recent activities from proposals
            const recentActivities = proposals
                .slice(0, 5)
                .map(p => {
                    let message = '';
                    let type = 'info';

                    if (p.status === 'submitted') {
                        message = `New proposal submitted by Group ${p.group_id}`;
                        type = 'info';
                    } else if (p.status === 'approved') {
                        message = `Proposal approved for Group ${p.group_id}`;
                        type = 'success';
                    } else if (p.status === 'under_review') {
                        message = `Panel assigned to Group ${p.group_id}`;
                        type = 'info';
                    }

                    return {
                        message,
                        time: new Date(p.submission_date).toLocaleDateString(),
                        type
                    };
                })
                .filter(a => a.message);

            setDashboardData({
                totalStudents,
                totalGroups,
                totalProposals,
                submittedProposals,
                underReviewProposals,
                approvedProposals,
                rejectedProposals,
                totalDefenses,
                scheduledDefenses,
                completedDefenses,
                totalSupervisors,
                activeSupervisors,
                averageGroupsPerSupervisor,
                recentActivities
            });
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

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="coordinator-dashboard">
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
                        <span className="notification-badge">8</span>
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
                                <button onClick={() => navigate('/coordinator/profile')}>
                                    <PersonOutline /> Profile
                                </button>
                                <button onClick={() => navigate('/coordinator/settings')}>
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
                        <span className="profile-role">Coordinator</span>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <button className="nav-item active" onClick={() => navigate('/coordinator/dashboard')}>
                        <Dashboard /> <span>Dashboard</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/proposals')}>
                        <Description /> <span>Proposals</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/defenses')}>
                        <Event /> <span>Defenses</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/allocation')}>
                        <SupervisorAccount /> <span>Allocation</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/grades')}>
                        <BarChart /> <span>Grades</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/documents')}>
                        <Folder /> <span>Documents</span>
                    </button>
                </nav>
            </aside>

            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
            )}

            <main className="dashboard-main">
                <div className="dashboard-welcome">
                    <h2>Welcome back, {user?.first_name} {user?.last_name}!</h2>
                    <p>Here's your FYP coordination overview</p>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
                            <Group />
                        </div>
                        <div className="stat-content">
                            <h3>Total Students</h3>
                            <p className="stat-value">{dashboardData?.totalStudents}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
                            <Group />
                        </div>
                        <div className="stat-content">
                            <h3>Total Groups</h3>
                            <p className="stat-value">{dashboardData?.totalGroups}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
                            <Description />
                        </div>
                        <div className="stat-content">
                            <h3>Total Proposals</h3>
                            <p className="stat-value">{dashboardData?.totalProposals}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
                            <Assignment />
                        </div>
                        <div className="stat-content">
                            <h3>Under Review</h3>
                            <p className="stat-value">{dashboardData?.underReviewProposals}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
                            <Assignment />
                        </div>
                        <div className="stat-content">
                            <h3>Approved</h3>
                            <p className="stat-value">{dashboardData?.approvedProposals}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #EC4899, #F472B6)' }}>
                            <Event />
                        </div>
                        <div className="stat-content">
                            <h3>Total Defenses</h3>
                            <p className="stat-value">{dashboardData?.totalDefenses}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #14B8A6, #5EEAD4)' }}>
                            <SupervisorAccount />
                        </div>
                        <div className="stat-content">
                            <h3>Active Supervisors</h3>
                            <p className="stat-value">{dashboardData?.activeSupervisors}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #6366F1, #818CF8)' }}>
                            <TrendingUp />
                        </div>
                        <div className="stat-content">
                            <h3>Avg Groups/Supervisor</h3>
                            <p className="stat-value">{dashboardData?.averageGroupsPerSupervisor}</p>
                        </div>
                    </motion.div>
                </div>

                {/* Dashboard Grid */}
                <div className="dashboard-grid">
                    {/* Proposal Status Breakdown */}
                    <motion.div
                        className="dashboard-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9 }}
                    >
                        <div className="card-header">
                            <h3><Description /> Proposal Status</h3>
                            <button className="btn-view-all" onClick={() => navigate('/coordinator/proposals')}>
                                View All
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="status-breakdown">
                                <div className="status-item">
                                    <div className="status-bar" style={{ width: `${(dashboardData?.submittedProposals / dashboardData?.totalProposals) * 100}%`, background: '#3B82F6' }}></div>
                                    <div className="status-info">
                                        <span className="status-label">Submitted</span>
                                        <span className="status-count">{dashboardData?.submittedProposals}</span>
                                    </div>
                                </div>
                                <div className="status-item">
                                    <div className="status-bar" style={{ width: `${(dashboardData?.underReviewProposals / dashboardData?.totalProposals) * 100}%`, background: '#F59E0B' }}></div>
                                    <div className="status-info">
                                        <span className="status-label">Under Review</span>
                                        <span className="status-count">{dashboardData?.underReviewProposals}</span>
                                    </div>
                                </div>
                                <div className="status-item">
                                    <div className="status-bar" style={{ width: `${(dashboardData?.approvedProposals / dashboardData?.totalProposals) * 100}%`, background: '#10B981' }}></div>
                                    <div className="status-info">
                                        <span className="status-label">Approved</span>
                                        <span className="status-count">{dashboardData?.approvedProposals}</span>
                                    </div>
                                </div>
                                <div className="status-item">
                                    <div className="status-bar" style={{ width: `${(dashboardData?.rejectedProposals / dashboardData?.totalProposals) * 100}%`, background: '#EF4444' }}></div>
                                    <div className="status-info">
                                        <span className="status-label">Rejected</span>
                                        <span className="status-count">{dashboardData?.rejectedProposals}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Defense Schedule Overview */}
                    <motion.div
                        className="dashboard-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.0 }}
                    >
                        <div className="card-header">
                            <h3><Event /> Defense Schedule</h3>
                            <button className="btn-view-all" onClick={() => navigate('/coordinator/defenses')}>
                                View Calendar
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="defense-summary">
                                <div className="defense-stat">
                                    <div className="defense-icon" style={{ background: '#3B82F6' }}>
                                        <Event />
                                    </div>
                                    <div>
                                        <p className="defense-count">{dashboardData?.scheduledDefenses}</p>
                                        <p className="defense-label">Scheduled</p>
                                    </div>
                                </div>
                                <div className="defense-stat">
                                    <div className="defense-icon" style={{ background: '#10B981' }}>
                                        <Assignment />
                                    </div>
                                    <div>
                                        <p className="defense-count">{dashboardData?.completedDefenses}</p>
                                        <p className="defense-label">Completed</p>
                                    </div>
                                </div>
                                <div className="defense-stat">
                                    <div className="defense-icon" style={{ background: '#F59E0B' }}>
                                        <TrendingUp />
                                    </div>
                                    <div>
                                        <p className="defense-count">{Math.round((dashboardData?.completedDefenses / dashboardData?.totalDefenses) * 100)}%</p>
                                        <p className="defense-label">Completion Rate</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Supervisor Workload */}
                    <motion.div
                        className="dashboard-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.1 }}
                    >
                        <div className="card-header">
                            <h3><SupervisorAccount /> Supervisor Workload</h3>
                            <button className="btn-view-all" onClick={() => navigate('/coordinator/allocation')}>
                                Manage
                            </button>
                        </div>
                        <div className="card-body">
                            <div className="workload-info">
                                <div className="workload-stat">
                                    <span className="workload-label">Total Supervisors</span>
                                    <span className="workload-value">{dashboardData?.totalSupervisors}</span>
                                </div>
                                <div className="workload-stat">
                                    <span className="workload-label">Active</span>
                                    <span className="workload-value" style={{ color: '#10B981' }}>{dashboardData?.activeSupervisors}</span>
                                </div>
                                <div className="workload-stat">
                                    <span className="workload-label">Avg Groups/Supervisor</span>
                                    <span className="workload-value" style={{ color: '#3B82F6' }}>{dashboardData?.averageGroupsPerSupervisor}</span>
                                </div>
                            </div>
                            <div className="workload-progress">
                                <div className="progress-label">
                                    <span>Allocation Progress</span>
                                    <span>{Math.round((dashboardData?.activeSupervisors / dashboardData?.totalSupervisors) * 100)}%</span>
                                </div>
                                <div className="progress-bar-large">
                                    <div className="progress-fill-large" style={{ width: `${(dashboardData?.activeSupervisors / dashboardData?.totalSupervisors) * 100}%`, background: '#10B981' }}></div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Recent Activity */}
                    <motion.div
                        className="dashboard-card activity-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2 }}
                    >
                        <div className="card-header">
                            <h3><Notifications /> Recent Activity</h3>
                        </div>
                        <div className="card-body">
                            <ul className="activity-list">
                                {dashboardData?.recentActivities.map((activity, index) => (
                                    <li key={index} className={`activity-item ${activity.type}`}>
                                        <div className="activity-icon">
                                            {activity.type === 'success' && <Assignment />}
                                            {activity.type === 'info' && <Notifications />}
                                        </div>
                                        <div className="activity-content">
                                            <p className="activity-message">{activity.message}</p>
                                            <span className="activity-time">{activity.time}</span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>

                    {/* Quick Actions */}
                    <motion.div
                        className="dashboard-card actions-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.3 }}
                    >
                        <div className="card-header">
                            <h3>Quick Actions</h3>
                        </div>
                        <div className="card-body">
                            <div className="actions-grid">
                                <button className="action-btn" onClick={() => navigate('/coordinator/proposals')}>
                                    <Description />
                                    <span>Manage Proposals</span>
                                </button>
                                <button className="action-btn" onClick={() => navigate('/coordinator/defenses')}>
                                    <Event />
                                    <span>Schedule Defense</span>
                                </button>
                                <button className="action-btn" onClick={() => navigate('/coordinator/allocation')}>
                                    <SupervisorAccount />
                                    <span>Assign Supervisor</span>
                                </button>
                                <button className="action-btn" onClick={() => navigate('/coordinator/grades')}>
                                    <BarChart />
                                    <span>View Grades</span>
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default CoordinatorDashboard;
