import {
    AccessTime,
    Assignment,
    Book,
    CheckCircle,
    Dashboard,
    Event,
    Folder,
    Group,
    Logout,
    Menu,
    PersonOutline,
    Schedule,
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
import evaluationService from '../../services/evaluationService';
import './EvaluationsList.css';

const EvaluationsList = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [evaluationsData, setEvaluationsData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all, pending, completed

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchEvaluationsData();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchEvaluationsData = async () => {
        try {
            setIsLoading(true);
            const response = await evaluationService.getMyAssignments();

            if (response.success) {
                // Transform backend data to match frontend structure
                const assignments = response.assignments || [];
                const pending = assignments.filter(a => !a.evaluation_status.completed);
                const completed = assignments.filter(a => a.evaluation_status.completed);

                setEvaluationsData({
                    totalAssignments: assignments.length,
                    pendingEvaluations: pending.length,
                    completedEvaluations: completed.length,
                    evaluations: assignments.map(assignment => ({
                        evaluation_id: assignment.evaluation_id,
                        proposal_id: assignment.proposal.proposal_id,
                        proposal: {
                            proposal_id: assignment.proposal.proposal_id,
                            title: assignment.proposal.title,
                            domain: assignment.proposal.domain,
                            submission_date: assignment.proposal.submission_date,
                            abstract: assignment.proposal.problem_statement?.substring(0, 200) + '...'
                        },
                        group_id: assignment.proposal.group_id,
                        students: assignment.students,
                        assigned_date: assignment.proposal.created_at,
                        deadline: assignment.proposal.deadline,
                        status: assignment.evaluation_status.completed ? 'completed' : 'pending',
                        score: assignment.evaluation_status.score,
                        evaluated_at: assignment.evaluation_status.evaluated_at,
                        document: assignment.document
                    }))
                });
            } else {
                // No assignments found
                setEvaluationsData({
                    totalAssignments: 0,
                    pendingEvaluations: 0,
                    completedEvaluations: 0,
                    evaluations: []
                });
            }
        } catch (error) {
            console.error('Error fetching evaluations:', error);

            // Check if it's a 403 error (access denied)
            if (error.response?.status === 403) {
                const errorMsg = error.response?.data?.error || 'Access denied';
                alert(`Access Denied: ${errorMsg}\n\nPlease login as a supervisor account.\n\nTest Supervisors:\n- ayesha.khan@bahria.edu.pk / Ayesha123\n- bilal.hassan@bahria.edu.pk / Bilal123\n- fatima.ali@bahria.edu.pk / Fatima123`);

                // Show empty state instead of mock data
                setEvaluationsData({
                    totalAssignments: 0,
                    pendingEvaluations: 0,
                    completedEvaluations: 0,
                    evaluations: []
                });
            } else {
                // Fallback to mock data for other errors (development)
                setEvaluationsData({
                    totalAssignments: 5,
                    pendingEvaluations: 3,
                    completedEvaluations: 2,
                    evaluations: [
                        {
                            evaluation_id: 1,
                            proposal_id: 4,
                            proposal: {
                                proposal_id: 4,
                                title: 'Blockchain-Based Voting System',
                                domain: 'Blockchain Technology',
                                submission_date: '2025-11-15T10:00:00',
                                plagiarism_score: 12,
                                abstract: 'A secure and transparent voting system using blockchain technology to ensure vote integrity and prevent fraud.'
                            },
                            group_id: 4,
                            group_name: 'Group Delta',
                            students: [
                                { student_id: 10, name: 'Zain Ali', registration: '01-131-192-050' },
                                { student_id: 11, name: 'Hira Ahmed', registration: '01-131-192-051' }
                            ],
                            assigned_date: '2025-11-20T09:00:00',
                            deadline: '2025-12-20T23:59:59',
                            status: 'pending',
                            evaluator_id: 1
                        },
                        {
                            evaluation_id: 2,
                            proposal_id: 5,
                            proposal: {
                                proposal_id: 5,
                                title: 'Mobile Health Monitoring App',
                                domain: 'Mobile Application Development',
                                submission_date: '2025-11-18T14:00:00',
                                plagiarism_score: 8,
                                abstract: 'A comprehensive mobile application for real-time health monitoring and patient data management.'
                            },
                            group_id: 5,
                            group_name: 'Group Epsilon',
                            students: [
                                { student_id: 12, name: 'Kamran Shah', registration: '01-131-192-052' },
                                { student_id: 13, name: 'Nida Khan', registration: '01-131-192-053' },
                                { student_id: 14, name: 'Asad Malik', registration: '01-131-192-054' }
                            ],
                            assigned_date: '2025-11-22T10:00:00',
                            deadline: '2025-12-22T23:59:59',
                            status: 'pending',
                            evaluator_id: 1
                        },
                        {
                            evaluation_id: 3,
                            proposal_id: 6,
                            proposal: {
                                proposal_id: 6,
                                title: 'Smart Home Automation System',
                                domain: 'Internet of Things',
                                submission_date: '2025-11-20T11:00:00',
                                plagiarism_score: 15,
                                abstract: 'An IoT-based smart home system for automated control of home appliances and energy management.'
                            },
                            group_id: 6,
                            group_name: 'Group Zeta',
                            students: [
                                { student_id: 15, name: 'Fahad Iqbal', registration: '01-131-192-055' },
                                { student_id: 16, name: 'Sana Tariq', registration: '01-131-192-056' }
                            ],
                            assigned_date: '2025-11-25T09:00:00',
                            deadline: '2025-12-25T23:59:59',
                            status: 'pending',
                            evaluator_id: 1
                        },
                        {
                            evaluation_id: 4,
                            proposal_id: 7,
                            proposal: {
                                proposal_id: 7,
                                title: 'E-Commerce Platform with AI Recommendations',
                                domain: 'Web Development',
                                submission_date: '2025-10-15T10:00:00',
                                plagiarism_score: 10,
                                abstract: 'An intelligent e-commerce platform with AI-powered product recommendations and personalized shopping experience.'
                            },
                            group_id: 7,
                            group_name: 'Group Eta',
                            students: [
                                { student_id: 17, name: 'Imran Hassan', registration: '01-131-192-057' },
                                { student_id: 18, name: 'Rabia Khan', registration: '01-131-192-058' },
                                { student_id: 19, name: 'Talha Ahmed', registration: '01-131-192-059' }
                            ],
                            assigned_date: '2025-10-20T09:00:00',
                            deadline: '2025-11-20T23:59:59',
                            status: 'completed',
                            evaluator_id: 1,
                            evaluated_at: '2025-11-18T15:30:00',
                            total_score: 85,
                            recommendation: 'approve'
                        },
                        {
                            evaluation_id: 5,
                            proposal_id: 8,
                            proposal: {
                                proposal_id: 8,
                                title: 'Augmented Reality Learning Platform',
                                domain: 'Augmented Reality',
                                submission_date: '2025-10-20T14:00:00',
                                plagiarism_score: 18,
                                abstract: 'An AR-based educational platform for interactive and immersive learning experiences.'
                            },
                            group_id: 8,
                            group_name: 'Group Theta',
                            students: [
                                { student_id: 20, name: 'Waqas Ali', registration: '01-131-192-060' },
                                { student_id: 21, name: 'Maryam Fatima', registration: '01-131-192-061' }
                            ],
                            assigned_date: '2025-10-25T09:00:00',
                            deadline: '2025-11-25T23:59:59',
                            status: 'completed',
                            evaluator_id: 1,
                            evaluated_at: '2025-11-22T10:15:00',
                            total_score: 78,
                            recommendation: 'revision_required'
                        }
                    ]
                });
            }
        } finally {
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
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#10B981';
            case 'pending': return '#F59E0B';
            case 'overdue': return '#EF4444';
            default: return '#64748B';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'completed': return 'Completed';
            case 'pending': return 'Pending';
            case 'overdue': return 'Overdue';
            default: return status;
        }
    };

    const getDaysRemaining = (deadline) => {
        if (!deadline) return null; // No deadline set

        const now = new Date();
        const deadlineDate = new Date(deadline);

        // Check if date is valid
        if (isNaN(deadlineDate.getTime())) return null;

        const diffTime = deadlineDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const filteredEvaluations = evaluationsData?.evaluations.filter(evaluation => {
        if (filterStatus === 'all') return true;
        if (filterStatus === 'pending') return evaluation.status === 'pending';
        if (filterStatus === 'completed') return evaluation.status === 'completed';
        return true;
    }) || [];

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading evaluations...</p>
            </div>
        );
    }

    return (
        <div className="evaluations-list-page">
            <header className="evaluations-header">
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

            <aside className={`evaluations-sidebar ${isSidebarOpen ? 'open' : ''}`}>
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
                    <button className="nav-item active" onClick={() => navigate('/supervisor/evaluate')}>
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

            <main className="evaluations-main">
                <div className="page-header">
                    <h2>Proposal Evaluations</h2>
                    <p>Review and evaluate student proposals</p>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
                            <Assignment />
                        </div>
                        <div className="stat-content">
                            <h3>Total Assignments</h3>
                            <p className="stat-value">{evaluationsData?.totalAssignments}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
                            <Schedule />
                        </div>
                        <div className="stat-content">
                            <h3>Pending Evaluations</h3>
                            <p className="stat-value">{evaluationsData?.pendingEvaluations}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
                            <CheckCircle />
                        </div>
                        <div className="stat-content">
                            <h3>Completed</h3>
                            <p className="stat-value">{evaluationsData?.completedEvaluations}</p>
                        </div>
                    </motion.div>
                </div>

                {/* Filter Buttons */}
                <div className="filter-section">
                    <button
                        className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('all')}
                    >
                        All ({evaluationsData?.evaluations.length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('pending')}
                    >
                        Pending ({evaluationsData?.evaluations.filter(e => e.status === 'pending').length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('completed')}
                    >
                        Completed ({evaluationsData?.evaluations.filter(e => e.status === 'completed').length})
                    </button>
                </div>

                {/* Evaluations Grid */}
                <div className="evaluations-grid">
                    {filteredEvaluations.map((evaluation, index) => {
                        const daysRemaining = getDaysRemaining(evaluation.deadline);
                        const isOverdue = daysRemaining !== null && daysRemaining < 0;
                        const isUrgent = daysRemaining !== null && daysRemaining <= 3 && daysRemaining >= 0;

                        return (
                            <motion.div
                                key={evaluation.evaluation_id}
                                className="evaluation-card"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + index * 0.1 }}
                            >
                                <div className="evaluation-card-header">
                                    <div className="evaluation-title-section">
                                        <h3>{evaluation.proposal.title}</h3>
                                        <span className="evaluation-domain">{evaluation.proposal.domain}</span>
                                    </div>
                                    <span
                                        className="status-badge"
                                        style={{ background: getStatusColor(evaluation.status) }}
                                    >
                                        {getStatusLabel(evaluation.status)}
                                    </span>
                                </div>

                                <div className="evaluation-info">
                                    <div className="info-row">
                                        <span className="info-label">Group:</span>
                                        <span className="info-value">{evaluation.group_name}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="info-label">Students:</span>
                                        <span className="info-value">{evaluation.students.map(s => s.name).join(', ')}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="info-label">Submitted:</span>
                                        <span className="info-value">
                                            {evaluation.proposal.submission_date
                                                ? formatDate(evaluation.proposal.submission_date)
                                                : 'Not submitted'}
                                        </span>
                                    </div>
                                    {evaluation.proposal.plagiarism_score !== undefined && (
                                        <div className="info-row">
                                            <span className="info-label">Plagiarism:</span>
                                            <span className="info-value" style={{
                                                color: evaluation.proposal.plagiarism_score < 20 ? '#10B981' : '#F59E0B'
                                            }}>
                                                {evaluation.proposal.plagiarism_score}%
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="evaluation-abstract">
                                    <h4>Abstract</h4>
                                    <p>{evaluation.proposal.abstract}</p>
                                </div>

                                {evaluation.status === 'pending' && daysRemaining !== null && (
                                    <div className={`deadline-info ${isOverdue ? 'overdue' : isUrgent ? 'urgent' : ''}`}>
                                        <Schedule />
                                        <span>
                                            {isOverdue
                                                ? `Overdue by ${Math.abs(daysRemaining)} days`
                                                : `${daysRemaining} days remaining`}
                                        </span>
                                    </div>
                                )}

                                {evaluation.status === 'completed' && (
                                    <div className="completed-info">
                                        <CheckCircle />
                                        <span>Evaluated on {formatDate(evaluation.evaluated_at)}</span>
                                        <span className="score-badge">Score: {evaluation.total_score}/100</span>
                                    </div>
                                )}

                                <div className="evaluation-actions">
                                    {evaluation.status === 'pending' ? (
                                        <button
                                            className="btn-evaluate"
                                            onClick={() => navigate(`/supervisor/evaluate/${evaluation.proposal_id}?evaluation_id=${evaluation.evaluation_id}`)}
                                        >
                                            <Assignment /> Evaluate Now
                                        </button>
                                    ) : (
                                        <button
                                            className="btn-view"
                                            onClick={() => navigate(`/supervisor/evaluate/${evaluation.proposal_id}?evaluation_id=${evaluation.evaluation_id}`)}
                                        >
                                            <Visibility /> View Evaluation
                                        </button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default EvaluationsList;
