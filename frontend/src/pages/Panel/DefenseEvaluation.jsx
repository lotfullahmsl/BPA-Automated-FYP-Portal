import {
    AccessTime,
    Assignment,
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
    Save,
    Settings,
    SupervisorAccount
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import defenseEvaluationService from '../../services/defenseEvaluationService';
import './DefenseEvaluation.css';

const DefenseEvaluation = () => {
    const navigate = useNavigate();
    const { defenseId } = useParams();
    const [user, setUser] = useState(null);
    const [defense, setDefense] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        presentation_quality: '',
        problem_understanding: '',
        solution_approach: '',
        technical_knowledge: '',
        qa_performance: '',
        comments: '',
        recommendation: 'pass'
    });

    const evaluationCriteria = [
        { key: 'presentation_quality', label: 'Presentation Quality', max: 25, description: 'Clarity, organization, visual aids' },
        { key: 'problem_understanding', label: 'Problem Understanding', max: 20, description: 'Problem definition and analysis' },
        { key: 'solution_approach', label: 'Solution Approach', max: 25, description: 'Methodology and implementation' },
        { key: 'technical_knowledge', label: 'Technical Knowledge', max: 15, description: 'Technical depth and accuracy' },
        { key: 'qa_performance', label: 'Q&A Performance', max: 15, description: 'Response to questions' }
    ];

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

        fetchDefenseDetails();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, [defenseId]);

    const fetchDefenseDetails = async () => {
        try {
            setIsLoading(true);
            const storedUser = JSON.parse(localStorage.getItem('user'));

            if (!storedUser || !storedUser.faculty_id) {
                alert('User information not found');
                navigate('/panel/defenses');
                return;
            }

            // Check if already evaluated
            const evalCheck = await defenseEvaluationService.getMyEvaluation(
                parseInt(defenseId)
            );

            if (evalCheck.evaluation) {
                alert('You have already evaluated this defense');
                navigate('/panel/defenses');
                return;
            }

            // Fetch defense details
            const response = await defenseEvaluationService.getDefenseDetails(parseInt(defenseId));

            if (response.success) {
                setDefense(response.defense);
            } else {
                alert(response.error || 'Failed to load defense details');
                navigate('/panel/defenses');
            }

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching defense:', error);
            alert('Failed to load defense details');
            navigate('/panel/defenses');
            setIsLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const calculateTotal = () => {
        return evaluationCriteria.reduce((total, criteria) => {
            return total + (parseInt(formData[criteria.key]) || 0);
        }, 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate all scores are filled
        const missingFields = evaluationCriteria.filter(c => !formData[c.key]);
        if (missingFields.length > 0) {
            alert('Please fill all evaluation criteria');
            return;
        }

        // Validate score ranges
        for (const criteria of evaluationCriteria) {
            const score = parseInt(formData[criteria.key]);
            if (score < 0 || score > criteria.max) {
                alert(`${criteria.label} must be between 0 and ${criteria.max}`);
                return;
            }
        }

        // Validate comments
        if (!formData.comments || formData.comments.trim().length < 50) {
            alert('Comments must be at least 50 characters');
            return;
        }

        setIsSubmitting(true);

        try {
            const evaluationData = {
                presentation_quality: parseInt(formData.presentation_quality),
                problem_understanding: parseInt(formData.problem_understanding),
                solution_approach: parseInt(formData.solution_approach),
                technical_knowledge: parseInt(formData.technical_knowledge),
                qa_performance: parseInt(formData.qa_performance),
                comments: formData.comments.trim(),
                recommendation: formData.recommendation
            };

            const response = await defenseEvaluationService.submitEvaluation(
                parseInt(defenseId),
                evaluationData
            );

            if (response.success) {
                alert('Evaluation submitted successfully!');
                navigate('/panel/defenses');
            } else {
                alert(response.error || 'Failed to submit evaluation');
            }
        } catch (error) {
            console.error('Error submitting evaluation:', error);
            alert('Failed to submit evaluation');
        } finally {
            setIsSubmitting(false);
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
                <p>Loading defense details...</p>
            </div>
        );
    }

    if (!defense) {
        return (
            <div className="dashboard-loading">
                <p>Defense not found</p>
            </div>
        );
    }

    const totalScore = calculateTotal();

    return (
        <div className="defense-evaluation">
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
                        <h2>Defense Evaluation</h2>
                        <p>Submit your evaluation for the defense session</p>
                    </div>
                </div>

                {/* Defense Info Card */}
                <div className="defense-info-card">
                    <div className="info-header">
                        <div>
                            <h3>{defense.title}</h3>
                            <span
                                className="defense-type-badge"
                                style={{ background: getDefenseTypeColor(defense.defense_type) }}
                            >
                                {defenseTypes[defense.defense_type]?.label || defense.defense_type?.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <div className="info-grid">
                        <div className="info-item">
                            <Event />
                            <span>{formatDate(defense.defense_date)} at {defense.defense_time}</span>
                        </div>
                        <div className="info-item">
                            <span>📍 {defense.location}</span>
                        </div>
                        <div className="info-item">
                            <Group />
                            <span>{defense.students.map(s => s.name).join(', ')}</span>
                        </div>
                    </div>
                </div>

                {/* Evaluation Form */}
                <form onSubmit={handleSubmit} className="evaluation-form">
                    <div className="form-section">
                        <h3>Evaluation Criteria (Total: 100 points)</h3>

                        {evaluationCriteria.map((criteria) => (
                            <div key={criteria.key} className="criteria-item">
                                <div className="criteria-header">
                                    <div>
                                        <h4>{criteria.label}</h4>
                                        <p className="criteria-description">{criteria.description}</p>
                                    </div>
                                    <span className="criteria-max">Max: {criteria.max} points</span>
                                </div>
                                <div className="score-input-wrapper">
                                    <input
                                        type="number"
                                        min="0"
                                        max={criteria.max}
                                        value={formData[criteria.key]}
                                        onChange={(e) => handleInputChange(criteria.key, e.target.value)}
                                        placeholder={`0-${criteria.max}`}
                                        required
                                    />
                                    <div className="score-bar">
                                        <div
                                            className="score-fill"
                                            style={{
                                                width: `${(parseInt(formData[criteria.key]) || 0) / criteria.max * 100}%`,
                                                background: (parseInt(formData[criteria.key]) || 0) >= criteria.max * 0.7 ? '#10B981' : '#3B82F6'
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="total-score-display">
                            <span className="total-label">Total Score:</span>
                            <span className="total-value">{totalScore}/100</span>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Comments & Feedback</h3>
                        <textarea
                            value={formData.comments}
                            onChange={(e) => handleInputChange('comments', e.target.value)}
                            placeholder="Provide detailed feedback on the defense presentation..."
                            rows="6"
                        />
                    </div>

                    <div className="form-section">
                        <h3>Recommendation</h3>
                        <div className="recommendation-options">
                            <label className={`recommendation-option ${formData.recommendation === 'pass' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="recommendation"
                                    value="pass"
                                    checked={formData.recommendation === 'pass'}
                                    onChange={(e) => handleInputChange('recommendation', e.target.value)}
                                />
                                <div className="option-content">
                                    <CheckCircle style={{ color: '#10B981' }} />
                                    <span>Pass</span>
                                </div>
                            </label>
                            <label className={`recommendation-option ${formData.recommendation === 'conditional_pass' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="recommendation"
                                    value="conditional_pass"
                                    checked={formData.recommendation === 'conditional_pass'}
                                    onChange={(e) => handleInputChange('recommendation', e.target.value)}
                                />
                                <div className="option-content">
                                    <Assignment style={{ color: '#F59E0B' }} />
                                    <span>Conditional Pass</span>
                                </div>
                            </label>
                            <label className={`recommendation-option ${formData.recommendation === 'fail' ? 'selected' : ''}`}>
                                <input
                                    type="radio"
                                    name="recommendation"
                                    value="fail"
                                    checked={formData.recommendation === 'fail'}
                                    onChange={(e) => handleInputChange('recommendation', e.target.value)}
                                />
                                <div className="option-content">
                                    <Close style={{ color: '#EF4444' }} />
                                    <span>Fail</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => navigate('/panel/defenses')}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="spinner-small"></div>
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <Save /> Submit Evaluation
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </main>
        </div>
    );
};

export default DefenseEvaluation;
