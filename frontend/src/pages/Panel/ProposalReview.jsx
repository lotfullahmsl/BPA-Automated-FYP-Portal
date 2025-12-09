import {
    AccessTime,
    Assignment,
    CheckCircle,
    Dashboard,
    Description,
    Event,
    GetApp,
    Group,
    Logout,
    Menu,
    Notifications,
    PersonOutline,
    RateReview,
    Settings,
    SupervisorAccount,
    TrendingUp
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './ProposalReview.css';

const ProposalReview = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [proposals, setProposals] = useState([]);
    const [filteredProposals, setFilteredProposals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showEvaluationModal, setShowEvaluationModal] = useState(false);
    const [selectedProposal, setSelectedProposal] = useState(null);

    // Evaluation form state - matching backend ProposalEvaluation model
    const [evaluationForm, setEvaluationForm] = useState({
        problem_clarity_score: 0,
        objectives_clarity_score: 0,
        methodology_soundness_score: 0,
        innovation_feasibility_score: 0,
        literature_review_score: 0,
        presentation_quality_score: 0,
        comments: '',
        recommendation: ''
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchProposals();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        applyFilter();
    }, [filterStatus, proposals]);

    const fetchProposals = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');

            // Call backend API to get assigned proposals
            const response = await fetch('http://localhost:5000/api/evaluations/my-assignments', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                // Transform backend data to match frontend structure
                const transformedProposals = data.assignments.map(assignment => ({
                    evaluation_id: assignment.evaluation_id,
                    proposal_id: assignment.proposal.proposal_id,
                    group_id: assignment.proposal.group_id,
                    title: assignment.proposal.title,
                    problem_statement: assignment.proposal.problem_statement,
                    objectives: assignment.proposal.objectives,
                    methodology: assignment.proposal.methodology,
                    expected_outcomes: assignment.proposal.expected_outcomes,
                    domain: assignment.proposal.domain,
                    status: assignment.proposal.status,
                    submission_date: assignment.proposal.submission_date,
                    students: assignment.students,
                    document: assignment.document,
                    evaluation_status: assignment.evaluation_status
                }));

                setProposals(transformedProposals);
            } else {
                console.error('Failed to fetch proposals:', data.error);
                setProposals([]);
            }

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching proposals:', error);
            setProposals([]);
            setIsLoading(false);
        }
    };

    // MOCK DATA FALLBACK (for development only - remove in production)
    const fetchProposalsMock = async () => {
        try {
            setTimeout(() => {
                setProposals([
                    {
                        evaluation_id: 1,
                        proposal_id: 1,
                        group_id: 1,
                        title: 'AI-Based Healthcare Diagnosis System',
                        problem_statement: 'Current healthcare systems lack efficient AI-powered diagnostic tools...',
                        objectives: 'Develop an AI system for disease diagnosis...',
                        methodology: 'Machine learning algorithms with CNN...',
                        expected_outcomes: 'Accurate disease prediction with 95% accuracy',
                        domain: 'Artificial Intelligence',
                        keywords: ['AI', 'Healthcare', 'Machine Learning', 'CNN'],
                        technologies: ['Python', 'TensorFlow', 'React', 'Flask'],
                        document_path: '/uploads/proposals/group1_proposal.pdf',
                        status: 'under_review',
                        submission_date: '2025-12-01',
                        deadline: '2025-12-31',
                        revision_count: 0,
                        students: [
                            { name: 'Ahmed Ali', registration: 'BCS-19-001' },
                            { name: 'Sara Khan', registration: 'BCS-19-002' }
                        ],
                        evaluation_status: {
                            evaluated: false,
                            evaluation_id: null,
                            total_score: null,
                            evaluated_at: null
                        }
                    },
                    {
                        proposal_id: 2,
                        group_id: 2,
                        title: 'E-Commerce Platform with Recommendation Engine',
                        problem_statement: 'Traditional e-commerce lacks personalized recommendations...',
                        objectives: 'Build a scalable e-commerce platform...',
                        methodology: 'Collaborative filtering and content-based filtering...',
                        expected_outcomes: 'Personalized shopping experience',
                        domain: 'Web Development',
                        keywords: ['E-Commerce', 'Recommendation', 'Web', 'ML'],
                        technologies: ['Node.js', 'MongoDB', 'React', 'Python'],
                        document_path: '/uploads/proposals/group2_proposal.pdf',
                        status: 'under_review',
                        submission_date: '2025-12-02',
                        deadline: '2026-01-02',
                        revision_count: 0,
                        students: [
                            { name: 'Bilal Hassan', registration: 'BCS-19-003' }
                        ],
                        evaluation_status: {
                            evaluated: true,
                            evaluation_id: 1,
                            total_score: 88,
                            evaluated_at: '2025-12-10'
                        }
                    },
                    {
                        proposal_id: 3,
                        group_id: 3,
                        title: 'Smart Home Automation System',
                        problem_statement: 'Home automation systems are expensive and complex...',
                        objectives: 'Create affordable IoT-based home automation...',
                        methodology: 'IoT sensors with mobile app control...',
                        expected_outcomes: 'Cost-effective smart home solution',
                        domain: 'Internet of Things',
                        keywords: ['IoT', 'Smart Home', 'Automation', 'Mobile'],
                        technologies: ['Arduino', 'React Native', 'Firebase', 'MQTT'],
                        document_path: '/uploads/proposals/group3_proposal.pdf',
                        status: 'under_review',
                        submission_date: '2025-12-03',
                        deadline: '2026-01-03',
                        revision_count: 1,
                        students: [
                            { name: 'Fatima Noor', registration: 'BCS-19-004' },
                            { name: 'Hassan Raza', registration: 'BCS-19-005' }
                        ],
                        evaluation_status: {
                            evaluated: false,
                            evaluation_id: null,
                            total_score: null,
                            evaluated_at: null
                        }
                    }
                ]);
                setIsLoading(false);
            }, 1000);
        } catch (error) {
            console.error('Error fetching proposals:', error);
            setIsLoading(false);
        }
    };

    const applyFilter = () => {
        if (filterStatus === 'all') {
            setFilteredProposals(proposals);
        } else if (filterStatus === 'pending') {
            setFilteredProposals(proposals.filter(p => !p.evaluation_status.evaluated));
        } else if (filterStatus === 'completed') {
            setFilteredProposals(proposals.filter(p => p.evaluation_status.evaluated));
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const openEvaluationModal = (proposal) => {
        setSelectedProposal(proposal);
        setShowEvaluationModal(true);
        setEvaluationForm({
            problem_clarity_score: 0,
            objectives_clarity_score: 0,
            methodology_soundness_score: 0,
            innovation_feasibility_score: 0,
            literature_review_score: 0,
            presentation_quality_score: 0,
            comments: '',
            recommendation: ''
        });
    };

    const closeEvaluationModal = () => {
        setShowEvaluationModal(false);
        setSelectedProposal(null);
    };

    const handleScoreChange = (field, value) => {
        const numValue = parseInt(value) || 0;
        setEvaluationForm(prev => ({
            ...prev,
            [field]: numValue
        }));
    };

    const calculateTotalScore = () => {
        return (
            evaluationForm.problem_clarity_score +
            evaluationForm.objectives_clarity_score +
            evaluationForm.methodology_soundness_score +
            evaluationForm.innovation_feasibility_score +
            evaluationForm.literature_review_score +
            evaluationForm.presentation_quality_score
        );
    };

    const handleSubmitEvaluation = async () => {
        if (!selectedProposal) return;

        if (!evaluationForm.recommendation) {
            alert('Please select a recommendation');
            return;
        }

        try {
            // TODO: Replace with actual API call
            // POST /api/proposals/:proposalId/evaluate
            const token = localStorage.getItem('token');
            const totalScore = calculateTotalScore();

            const payload = {
                proposal_id: selectedProposal.proposal_id,
                ...evaluationForm,
                total_score: totalScore,
                evaluated_at: new Date().toISOString()
            };

            console.log('Submitting evaluation:', payload);

            // Simulate API call
            setTimeout(() => {
                alert('Evaluation submitted successfully!');
                closeEvaluationModal();
                fetchProposals();
            }, 500);
        } catch (error) {
            console.error('Error submitting evaluation:', error);
            alert('Failed to submit evaluation');
        }
    };

    const downloadDocument = async (document, title) => {
        try {
            if (!document || !document.document_id) {
                alert('No document available for download');
                return;
            }

            const token = localStorage.getItem('token');

            // Download document using document_id
            const response = await fetch(`http://localhost:5000/api/documents/${document.document_id}/download`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                // Create blob and download
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = document.file_name || `${title}_proposal.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                const error = await response.json();
                alert(`Failed to download: ${error.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error downloading document:', error);
            alert('Failed to download document');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const getStatusColor = (status) => {
        const colors = {
            'draft': '#64748B',
            'submitted': '#3B82F6',
            'under_review': '#F59E0B',
            'approved': '#10B981',
            'rejected': '#EF4444',
            'revision_required': '#F59E0B'
        };
        return colors[status] || '#64748B';
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading proposals...</p>
            </div>
        );
    }

    return (
        <div className="proposal-review">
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
                    <button className="nav-item" onClick={() => navigate('/panel/evaluations')}>
                        <RateReview /> <span>Evaluations</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/panel/proposals')}>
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
                        <h2>Proposal Reviews</h2>
                        <p>Evaluate assigned proposals and provide detailed feedback</p>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="filter-bar">
                    <div className="filter-buttons">
                        <button
                            className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('all')}
                        >
                            All Proposals ({proposals.length})
                        </button>
                        <button
                            className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('pending')}
                        >
                            Pending Review ({proposals.filter(p => !p.evaluation_status.evaluated).length})
                        </button>
                        <button
                            className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
                            onClick={() => setFilterStatus('completed')}
                        >
                            Completed ({proposals.filter(p => p.evaluation_status.evaluated).length})
                        </button>
                    </div>
                </div>

                {/* Proposals Grid */}
                <div className="proposals-grid">
                    {filteredProposals.map((proposal) => (
                        <motion.div
                            key={proposal.proposal_id}
                            className="proposal-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="proposal-card-header">
                                <div className="header-badges">
                                    <span
                                        className="status-badge"
                                        style={{ background: getStatusColor(proposal.status) }}
                                    >
                                        {proposal.status.replace('_', ' ').toUpperCase()}
                                    </span>
                                    {proposal.evaluation_status.evaluated && (
                                        <span className="evaluated-badge">
                                            <CheckCircle /> Evaluated
                                        </span>
                                    )}
                                </div>
                                <span className="group-badge">Group {proposal.group_id}</span>
                            </div>

                            <div className="proposal-card-body">
                                <h3>{proposal.title}</h3>

                                <div className="proposal-info-grid">
                                    <div className="info-item">
                                        <strong>Domain:</strong>
                                        <span>{proposal.domain}</span>
                                    </div>
                                    <div className="info-item">
                                        <strong>Submitted:</strong>
                                        <span>{formatDate(proposal.submission_date)}</span>
                                    </div>
                                    <div className="info-item">
                                        <strong>Deadline:</strong>
                                        <span>{formatDate(proposal.deadline)}</span>
                                    </div>
                                    <div className="info-item">
                                        <strong>Revisions:</strong>
                                        <span>{proposal.revision_count}</span>
                                    </div>
                                </div>

                                <div className="technologies-section">
                                    <strong>Technologies:</strong>
                                    <div className="tech-tags">
                                        {proposal.technologies.map((tech, index) => (
                                            <span key={index} className="tech-tag">{tech}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="keywords-section">
                                    <strong>Keywords:</strong>
                                    <div className="keyword-tags">
                                        {proposal.keywords.map((keyword, index) => (
                                            <span key={index} className="keyword-tag">{keyword}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="students-section">
                                    <h4><Group /> Students</h4>
                                    <div className="students-list">
                                        {proposal.students.map((student, index) => (
                                            <div key={index} className="student-item">
                                                <span className="student-name">{student.name}</span>
                                                <span className="student-reg">{student.registration}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {proposal.evaluation_status.evaluated && (
                                    <div className="evaluation-summary">
                                        <div className="score-display">
                                            <TrendingUp />
                                            <span className="score-label">Your Score:</span>
                                            <span className="score-value">{proposal.evaluation_status.total_score}/100</span>
                                        </div>
                                        <div className="evaluated-date">
                                            Evaluated on: {formatDate(proposal.evaluation_status.evaluated_at)}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="proposal-card-actions">
                                <button
                                    className="btn-download"
                                    onClick={() => downloadDocument(proposal.document, proposal.title)}
                                    disabled={!proposal.document}
                                >
                                    <GetApp /> {proposal.document ? 'Download Proposal' : 'No Document'}
                                </button>
                                {!proposal.evaluation_status.evaluated && (
                                    <button
                                        className="btn-evaluate"
                                        onClick={() => openEvaluationModal(proposal)}
                                    >
                                        <RateReview /> Submit Evaluation
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filteredProposals.length === 0 && (
                    <div className="empty-state">
                        <Assignment style={{ fontSize: 64, color: '#CBD5E1' }} />
                        <h3>No Proposals Found</h3>
                        <p>No proposals match the selected filter</p>
                    </div>
                )}
            </main>

            {/* Evaluation Modal */}
            {showEvaluationModal && selectedProposal && (
                <div className="modal-overlay" onClick={closeEvaluationModal}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                    >
                        <div className="modal-header">
                            <div>
                                <h2>Evaluate Proposal</h2>
                                <p className="modal-subtitle">{selectedProposal.title}</p>
                            </div>
                            <button className="close-btn" onClick={closeEvaluationModal}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="evaluation-form">
                                {/* Problem Clarity (0-20) */}
                                <div className="score-item">
                                    <div className="score-header">
                                        <label>Problem Clarity</label>
                                        <span className="score-display">{evaluationForm.problem_clarity_score}/20</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="20"
                                        value={evaluationForm.problem_clarity_score}
                                        onChange={(e) => handleScoreChange('problem_clarity_score', e.target.value)}
                                        className="score-slider"
                                    />
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${(evaluationForm.problem_clarity_score / 20) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Objectives Clarity (0-15) */}
                                <div className="score-item">
                                    <div className="score-header">
                                        <label>Objectives Clarity</label>
                                        <span className="score-display">{evaluationForm.objectives_clarity_score}/15</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="15"
                                        value={evaluationForm.objectives_clarity_score}
                                        onChange={(e) => handleScoreChange('objectives_clarity_score', e.target.value)}
                                        className="score-slider"
                                    />
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${(evaluationForm.objectives_clarity_score / 15) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Methodology Soundness (0-25) */}
                                <div className="score-item">
                                    <div className="score-header">
                                        <label>Methodology Soundness</label>
                                        <span className="score-display">{evaluationForm.methodology_soundness_score}/25</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="25"
                                        value={evaluationForm.methodology_soundness_score}
                                        onChange={(e) => handleScoreChange('methodology_soundness_score', e.target.value)}
                                        className="score-slider"
                                    />
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${(evaluationForm.methodology_soundness_score / 25) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Innovation/Feasibility (0-20) */}
                                <div className="score-item">
                                    <div className="score-header">
                                        <label>Innovation & Feasibility</label>
                                        <span className="score-display">{evaluationForm.innovation_feasibility_score}/20</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="20"
                                        value={evaluationForm.innovation_feasibility_score}
                                        onChange={(e) => handleScoreChange('innovation_feasibility_score', e.target.value)}
                                        className="score-slider"
                                    />
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${(evaluationForm.innovation_feasibility_score / 20) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Literature Review (0-10) */}
                                <div className="score-item">
                                    <div className="score-header">
                                        <label>Literature Review</label>
                                        <span className="score-display">{evaluationForm.literature_review_score}/10</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={evaluationForm.literature_review_score}
                                        onChange={(e) => handleScoreChange('literature_review_score', e.target.value)}
                                        className="score-slider"
                                    />
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${(evaluationForm.literature_review_score / 10) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Presentation Quality (0-10) */}
                                <div className="score-item">
                                    <div className="score-header">
                                        <label>Presentation Quality</label>
                                        <span className="score-display">{evaluationForm.presentation_quality_score}/10</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="10"
                                        value={evaluationForm.presentation_quality_score}
                                        onChange={(e) => handleScoreChange('presentation_quality_score', e.target.value)}
                                        className="score-slider"
                                    />
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${(evaluationForm.presentation_quality_score / 10) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Total Score */}
                                <div className="total-score">
                                    <span>Total Score:</span>
                                    <span className="total-value">{calculateTotalScore()}/100</span>
                                </div>

                                {/* Comments */}
                                <div className="form-group">
                                    <label>Comments & Feedback</label>
                                    <textarea
                                        rows="4"
                                        value={evaluationForm.comments}
                                        onChange={(e) => setEvaluationForm(prev => ({ ...prev, comments: e.target.value }))}
                                        placeholder="Provide detailed feedback on the proposal..."
                                        className="form-textarea"
                                    ></textarea>
                                </div>

                                {/* Recommendation */}
                                <div className="form-group">
                                    <label>Recommendation</label>
                                    <div className="recommendation-buttons">
                                        <button
                                            className={`rec-btn approve ${evaluationForm.recommendation === 'approve' ? 'active' : ''}`}
                                            onClick={() => setEvaluationForm(prev => ({ ...prev, recommendation: 'approve' }))}
                                        >
                                            <CheckCircle /> Approve
                                        </button>
                                        <button
                                            className={`rec-btn revision ${evaluationForm.recommendation === 'revision_required' ? 'active' : ''}`}
                                            onClick={() => setEvaluationForm(prev => ({ ...prev, recommendation: 'revision_required' }))}
                                        >
                                            <Assignment /> Revision Required
                                        </button>
                                        <button
                                            className={`rec-btn reject ${evaluationForm.recommendation === 'reject' ? 'active' : ''}`}
                                            onClick={() => setEvaluationForm(prev => ({ ...prev, recommendation: 'reject' }))}
                                        >
                                            ✗ Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={closeEvaluationModal}>Cancel</button>
                            <button className="btn-submit" onClick={handleSubmitEvaluation}>
                                Submit Evaluation
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default ProposalReview;
