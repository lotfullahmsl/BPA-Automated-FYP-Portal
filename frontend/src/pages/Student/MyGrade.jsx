import { AccessTime, Assessment, Book, Dashboard, EmojiEvents, Folder, Logout, Menu, PersonOutline, Settings, TrendingUp } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import gradeService from '../../services/gradeService';
import './MyGrade.css';

const MyGrade = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [grade, setGrade] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');

    const components = [
        { key: 'proposal_defense_score', label: 'Proposal Defense', weight: 10, color: '#8B5CF6' },
        { key: 'srs_score', label: 'SRS Defense', weight: 10, color: '#EC4899' },
        { key: 'supervisor_evaluation_score', label: 'Supervisor Evaluation', weight: 20, color: '#F59E0B' },
        { key: 'initial_defense_score', label: 'Initial Defense', weight: 10, color: '#3B82F6' },
        { key: 'midterm_defense_score', label: 'Midterm Defense', weight: 15, color: '#10B981' },
        { key: 'final_defense_score', label: 'Final Defense', weight: 25, color: '#EF4444' },
        { key: 'final_thesis_score', label: 'Final Thesis', weight: 10, color: '#6366F1' }
    ];

    const gradeColors = {
        'A': '#10B981',
        'B+': '#3B82F6',
        'B': '#6366F1',
        'C+': '#F59E0B',
        'C': '#EF4444',
        'F': '#DC2626'
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchGrade();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchGrade = async () => {
        try {
            const response = await gradeService.getMyGrade();
            if (response.success) {
                setGrade(response.grade);
            }
        } catch (error) {
            console.error('Error fetching grade:', error);
        } finally {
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
                <p>Loading your grade...</p>
            </div>
        );
    }

    if (!grade) {
        return (
            <div className="dashboard-loading">
                <Assessment style={{ fontSize: 64, color: '#3B82F6' }} />
                <h3>Grade Not Available</h3>
                <p>Your final grade has not been calculated yet</p>
            </div>
        );
    }

    return (
        <div className="my-grade">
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
                    <button className="nav-item" onClick={() => navigate('/student/proposal')}>
                        <Book /> <span>My Proposal</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/student/progress')}>
                        <TrendingUp /> <span>Progress</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/student/my-grade')}>
                        <Assessment /> <span>My Grade</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/student/documents')}>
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
                        <h2>My Final Grade</h2>
                        <p>View your complete FYP grade breakdown</p>
                    </div>
                </div>

                {/* Grade Summary Card */}
                <motion.div
                    className="grade-summary-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <div className="grade-header">
                        <EmojiEvents style={{ fontSize: 48, color: gradeColors[grade.letter_grade] || '#3B82F6' }} />
                        <div className="grade-info">
                            <h3>{grade.student?.name}</h3>
                            <p>{grade.student?.registration_number}</p>
                            {grade.project && <p className="project-title">{grade.project.title}</p>}
                        </div>
                    </div>

                    <div className="grade-display">
                        <div className="letter-grade" style={{ background: gradeColors[grade.letter_grade] || '#3B82F6' }}>
                            {grade.letter_grade || 'N/A'}
                        </div>
                        <div className="numerical-grade">
                            <span className="score">{grade.total_score?.toFixed(2) || '0.00'}</span>
                            <span className="max-score">/ 100</span>
                        </div>
                    </div>

                    {grade.is_finalized && (
                        <div className="finalized-badge">
                            ✓ Grade Finalized
                        </div>
                    )}
                </motion.div>

                {/* Components Breakdown */}
                <div className="components-section">
                    <h3>Grade Components</h3>
                    <div className="components-grid">
                        {components.map((component, index) => {
                            const score = grade[component.key];
                            const weightedScore = score ? (score * component.weight / 100).toFixed(2) : '0.00';

                            return (
                                <motion.div
                                    key={component.key}
                                    className="component-card"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <div className="component-header">
                                        <h4>{component.label}</h4>
                                        <span className="weight-badge" style={{ background: component.color }}>
                                            {component.weight}%
                                        </span>
                                    </div>

                                    <div className="component-score">
                                        <span className="score-value">{score?.toFixed(2) || 'N/A'}</span>
                                        <span className="score-max">/ 100</span>
                                    </div>

                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${score || 0}%`,
                                                background: component.color
                                            }}
                                        />
                                    </div>

                                    <div className="weighted-score">
                                        Weighted: <strong>{weightedScore}</strong> / {component.weight}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Grade Scale Reference */}
                <div className="grade-scale-section">
                    <h3>Grade Scale</h3>
                    <div className="grade-scale-grid">
                        {[
                            { grade: 'A', range: '85-100', color: '#10B981' },
                            { grade: 'B+', range: '80-84', color: '#3B82F6' },
                            { grade: 'B', range: '75-79', color: '#6366F1' },
                            { grade: 'C+', range: '70-74', color: '#F59E0B' },
                            { grade: 'C', range: '65-69', color: '#EF4444' },
                            { grade: 'F', range: '< 65', color: '#DC2626' }
                        ].map((item) => (
                            <div key={item.grade} className="grade-scale-item">
                                <div className="grade-badge" style={{ background: item.color }}>
                                    {item.grade}
                                </div>
                                <span className="grade-range">{item.range}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default MyGrade;
