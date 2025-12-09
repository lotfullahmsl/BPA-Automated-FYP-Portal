import {
    AccessTime,
    Assignment,
    CheckCircle,
    Close,
    Dashboard,
    Description,
    Download,
    Edit,
    Event,
    Folder,
    Lock,
    Logout,
    Menu,
    Notifications,
    PersonOutline,
    Settings,
    SupervisorAccount,
    TrendingUp,
    Visibility,
    Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './GradeManagement.css';

const GradeManagement = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [grades, setGrades] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedGrade, setSelectedGrade] = useState(null);
    const [editComponent, setEditComponent] = useState('');
    const [editScore, setEditScore] = useState('');

    const gradeComponents = [
        { key: 'proposal_defense_score', label: 'Proposal Defense', weight: 10 },
        { key: 'srs_score', label: 'SRS Document', weight: 10 },
        { key: 'supervisor_evaluation_score', label: 'Supervisor Evaluation', weight: 20 },
        { key: 'initial_defense_score', label: 'Initial Defense', weight: 10 },
        { key: 'midterm_defense_score', label: 'Midterm Defense', weight: 15 },
        { key: 'final_defense_score', label: 'Final Defense', weight: 25 },
        { key: 'final_thesis_score', label: 'Final Thesis', weight: 10 }
    ];

    const letterGrades = {
        'A': { min: 85, max: 100, color: '#10B981' },
        'B+': { min: 80, max: 84, color: '#3B82F6' },
        'B': { min: 75, max: 79, color: '#6366F1' },
        'C+': { min: 70, max: 74, color: '#F59E0B' },
        'C': { min: 65, max: 69, color: '#F97316' },
        'F': { min: 0, max: 64, color: '#EF4444' }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchGrades();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchGrades = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/grades/all', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setGrades(data.grades);
                setStatistics(data.statistics);
            }
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching grades:', error);
            setIsLoading(false);
        }
    };

    const handleCalculateGrade = async (studentId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/grades/calculate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ student_id: studentId })
            });

            const data = await response.json();

            if (data.success) {
                alert('Grade calculated successfully!');
                fetchGrades();
            } else {
                alert(data.error || 'Failed to calculate grade');
            }
        } catch (error) {
            console.error('Error calculating grade:', error);
            alert('Failed to calculate grade');
        }
    };

    const handleUpdateComponent = async () => {
        if (!editComponent || editScore === '') {
            alert('Please select component and enter score');
            return;
        }

        if (editScore < 0 || editScore > 100) {
            alert('Score must be between 0 and 100');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/grades/student/${selectedGrade.student_id}/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    component: editComponent,
                    score: parseFloat(editScore)
                })
            });

            const data = await response.json();

            if (data.success) {
                alert('Grade component updated successfully!');
                setShowEditModal(false);
                setEditComponent('');
                setEditScore('');
                fetchGrades();
            } else {
                alert(data.error || 'Failed to update grade');
            }
        } catch (error) {
            console.error('Error updating grade:', error);
            alert('Failed to update grade');
        }
    };

    const handleFinalizeAll = async () => {
        if (!window.confirm('Are you sure you want to finalize all grades? This action cannot be undone!')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/grades/finalize', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                alert(`Grades finalized for ${data.statistics.total_finalized} students!`);
                fetchGrades();
            } else {
                alert(data.error || 'Failed to finalize grades');
            }
        } catch (error) {
            console.error('Error finalizing grades:', error);
            alert('Failed to finalize grades');
        }
    };

    const exportToCSV = () => {
        const headers = ['Student Name', 'Registration', ...gradeComponents.map(c => c.label), 'Total', 'Grade', 'Status'];
        const rows = grades.map(g => [
            g.student_name,
            g.registration_number,
            ...gradeComponents.map(c => g[c.key] || '-'),
            g.total_score || '-',
            g.letter_grade || '-',
            g.is_finalized ? 'Finalized' : (g.is_complete ? 'Complete' : 'Incomplete')
        ]);

        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `grades_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getGradeColor = (grade) => {
        return letterGrades[grade]?.color || '#64748B';
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading grades...</p>
            </div>
        );
    }

    return (
        <div className="grade-management">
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
                    <button className="nav-item" onClick={() => navigate('/coordinator/dashboard')}>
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
                    <button className="nav-item active" onClick={() => navigate('/coordinator/grades')}>
                        <Assignment /> <span>Grades</span>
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
                <div className="page-header-wrapper">
                    <div className="page-header-content">
                        <h2>Grade Management</h2>
                        <p>Calculate, review, and finalize student grades</p>
                    </div>
                    <div className="header-actions">
                        <button className="btn-export" onClick={exportToCSV}>
                            <Download /> Export CSV
                        </button>
                        <button className="btn-finalize" onClick={handleFinalizeAll}>
                            <Lock /> Finalize All Grades
                        </button>
                    </div>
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
                                <SupervisorAccount />
                            </div>
                            <div className="stat-content">
                                <h3>Total Students</h3>
                                <div className="stat-value">{statistics.total_students}</div>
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
                                <div className="stat-value">{statistics.completed}</div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #D97706)' }}>
                                <Warning />
                            </div>
                            <div className="stat-content">
                                <h3>Incomplete</h3>
                                <div className="stat-value">{statistics.incomplete}</div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="stat-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #6D28D9)' }}>
                                <TrendingUp />
                            </div>
                            <div className="stat-content">
                                <h3>Average Score</h3>
                                <div className="stat-value">{statistics.average_score}%</div>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Grades Table */}
                <div className="grades-table-container">
                    <div className="table-wrapper">
                        <table className="grades-table">
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Registration</th>
                                    <th>Proposal<br />(10%)</th>
                                    <th>SRS<br />(10%)</th>
                                    <th>Supervisor<br />(20%)</th>
                                    <th>Initial<br />(10%)</th>
                                    <th>Midterm<br />(15%)</th>
                                    <th>Final<br />(25%)</th>
                                    <th>Thesis<br />(10%)</th>
                                    <th>Total</th>
                                    <th>Grade</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {grades.map((grade) => (
                                    <motion.tr
                                        key={grade.grade_id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        <td className="student-name">{grade.student_name}</td>
                                        <td>{grade.registration_number}</td>
                                        <td>{grade.proposal_defense_score || '-'}</td>
                                        <td>{grade.srs_score || '-'}</td>
                                        <td>{grade.supervisor_evaluation_score || '-'}</td>
                                        <td>{grade.initial_defense_score || '-'}</td>
                                        <td>{grade.midterm_defense_score || '-'}</td>
                                        <td>{grade.final_defense_score || '-'}</td>
                                        <td>{grade.final_thesis_score || '-'}</td>
                                        <td className="total-score">{grade.total_score || '-'}</td>
                                        <td>
                                            {grade.letter_grade && (
                                                <span
                                                    className="grade-badge"
                                                    style={{ background: getGradeColor(grade.letter_grade) }}
                                                >
                                                    {grade.letter_grade}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            {grade.is_finalized ? (
                                                <span className="status-badge finalized">
                                                    <Lock /> Finalized
                                                </span>
                                            ) : grade.is_complete ? (
                                                <span className="status-badge complete">
                                                    <CheckCircle /> Complete
                                                </span>
                                            ) : (
                                                <span className="status-badge incomplete">
                                                    <Warning /> Incomplete
                                                </span>
                                            )}
                                        </td>
                                        <td className="actions-cell">
                                            <button
                                                className="btn-icon"
                                                onClick={() => {
                                                    setSelectedGrade(grade);
                                                    setShowDetailsModal(true);
                                                }}
                                                title="View Details"
                                            >
                                                <Visibility />
                                            </button>
                                            {!grade.is_finalized && (
                                                <button
                                                    className="btn-icon"
                                                    onClick={() => {
                                                        setSelectedGrade(grade);
                                                        setShowEditModal(true);
                                                    }}
                                                    title="Edit Grade"
                                                >
                                                    <Edit />
                                                </button>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {grades.length === 0 && (
                        <div className="empty-state">
                            <Assignment style={{ fontSize: 64, color: '#CBD5E1' }} />
                            <h3>No grades available</h3>
                            <p>Grades will appear here once calculated</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Grade Details Modal */}
            {showDetailsModal && selectedGrade && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <motion.div
                        className="modal-content modal-large"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Grade Details - {selectedGrade.student_name}</h3>
                            <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="grade-summary">
                                <div className="summary-item">
                                    <span className="summary-label">Registration Number</span>
                                    <span className="summary-value">{selectedGrade.registration_number}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Total Score</span>
                                    <span className="summary-value">{selectedGrade.total_score || '-'}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Letter Grade</span>
                                    <span
                                        className="grade-badge-large"
                                        style={{ background: getGradeColor(selectedGrade.letter_grade) }}
                                    >
                                        {selectedGrade.letter_grade || '-'}
                                    </span>
                                </div>
                            </div>

                            <div className="components-breakdown">
                                <h4>Grade Components Breakdown</h4>
                                {gradeComponents.map((component) => (
                                    <div key={component.key} className="component-item">
                                        <div className="component-info">
                                            <span className="component-label">{component.label}</span>
                                            <span className="component-weight">Weight: {component.weight}%</span>
                                        </div>
                                        <div className="component-score">
                                            <span className="score-value">
                                                {selectedGrade[component.key] || '-'}
                                            </span>
                                            <div className="score-bar">
                                                <div
                                                    className="score-fill"
                                                    style={{
                                                        width: `${selectedGrade[component.key] || 0}%`,
                                                        background: selectedGrade[component.key] >= 85 ? '#10B981' :
                                                            selectedGrade[component.key] >= 70 ? '#3B82F6' :
                                                                selectedGrade[component.key] >= 65 ? '#F59E0B' : '#EF4444'
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowDetailsModal(false)}>
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Edit Grade Modal */}
            {showEditModal && selectedGrade && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Edit Grade Component</h3>
                            <button className="close-btn" onClick={() => setShowEditModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <p className="modal-description">
                                Update grade component for: <strong>{selectedGrade.student_name}</strong>
                            </p>

                            <div className="form-group">
                                <label>Component</label>
                                <select
                                    value={editComponent}
                                    onChange={(e) => setEditComponent(e.target.value)}
                                >
                                    <option value="">Select Component</option>
                                    {gradeComponents.map((component) => (
                                        <option key={component.key} value={component.key}>
                                            {component.label} ({component.weight}%)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Score (0-100)</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={editScore}
                                    onChange={(e) => setEditScore(e.target.value)}
                                    placeholder="Enter score"
                                />
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowEditModal(false)}>
                                Cancel
                            </button>
                            <button className="btn-primary" onClick={handleUpdateComponent}>
                                <Edit /> Update Grade
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default GradeManagement;
