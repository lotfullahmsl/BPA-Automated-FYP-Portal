import {
    AccessTime,
    Assignment,
    Book,
    CheckCircle,
    Dashboard,
    Description,
    Download,
    Event,
    Folder,
    Group,
    Logout,
    Menu,
    NavigateBefore,
    NavigateNext,
    PersonOutline,
    Settings,
    SupervisorAccount,
    TrendingUp,
    ZoomIn,
    ZoomOut
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import evaluationService from '../../services/evaluationService';
import proposalService from '../../services/proposalService';
import './Evaluation.css';

const Evaluation = () => {
    const navigate = useNavigate();
    const { proposalId } = useParams();
    const [user, setUser] = useState(null);
    const [proposalData, setProposalData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');

    // Evaluation form state
    const [evaluation, setEvaluation] = useState({
        problem_clarity_score: 0,
        objectives_clarity_score: 0,
        methodology_soundness_score: 0,
        innovation_feasibility_score: 0,
        literature_review_score: 0,
        presentation_quality_score: 0,
        comments: '',
        recommendation: 'approve'
    });

    // PDF viewer state
    const [pdfZoom, setPdfZoom] = useState(100);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages] = useState(15); // Mock total pages

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchProposalData();
        fetchExistingEvaluation();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, [proposalId]);

    const fetchProposalData = async () => {
        try {
            setIsLoading(true);

            // Get proposal details
            const proposalResponse = await proposalService.getProposal(proposalId);

            if (!proposalResponse.success) {
                alert('Failed to load proposal: ' + (proposalResponse.error || 'Unknown error'));
                navigate('/supervisor/evaluate');
                return;
            }

            const proposal = proposalResponse.proposal;

            // Get document for download and plagiarism score
            let documentUrl = null;
            let plagiarismScore = null;
            try {
                const docsResponse = await proposalService.getGroupDocuments(proposal.group_id, 'proposal');
                if (docsResponse.success && docsResponse.documents.length > 0) {
                    documentUrl = docsResponse.documents[0].file_path;
                    if (docsResponse.documents[0].plagiarism_report) {
                        plagiarismScore = docsResponse.documents[0].plagiarism_report.similarity_score;
                    }
                }
            } catch (err) {
                console.log('No document found:', err);
            }

            setProposalData({
                ...proposal,
                students: proposal.students || [],
                document_url: documentUrl,
                plagiarism_score: plagiarismScore,
                domain: proposal.domain || 'Not specified',
                group_name: `Group ${proposal.group_id}`
            });

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching proposal data:', error);
            alert('Failed to load proposal data');
            setIsLoading(false);
        }
    };

    const fetchExistingEvaluation = async () => {
        try {
            // Get evaluation_id from URL params
            const evaluationId = new URLSearchParams(window.location.search).get('evaluation_id');

            if (!evaluationId) {
                console.log('No evaluation_id in URL, starting with empty form');
                return;
            }

            // Fetch existing evaluation data
            const response = await evaluationService.getEvaluation(evaluationId);

            if (response.success && response.evaluation) {
                const evalData = response.evaluation;

                // Only pre-fill if evaluation has been submitted (has scores)
                if (evalData.total_score !== null && evalData.total_score > 0) {
                    setEvaluation({
                        problem_clarity_score: evalData.problem_clarity_score || 0,
                        objectives_clarity_score: evalData.objectives_clarity_score || 0,
                        methodology_soundness_score: evalData.methodology_soundness_score || 0,
                        innovation_feasibility_score: evalData.innovation_feasibility_score || 0,
                        literature_review_score: evalData.literature_review_score || 0,
                        presentation_quality_score: evalData.presentation_quality_score || 0,
                        comments: evalData.comments || '',
                        recommendation: evalData.recommendation || 'approve'
                    });
                    console.log('Loaded existing evaluation with total score:', evalData.total_score);
                }
            }
        } catch (error) {
            console.error('Error fetching existing evaluation:', error);
            // Don't show alert, just log - it's okay if evaluation doesn't exist yet
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleScoreChange = (field, value) => {
        const numValue = parseInt(value) || 0;
        setEvaluation(prev => ({
            ...prev,
            [field]: numValue
        }));
    };

    const calculateTotalScore = () => {
        return (
            evaluation.problem_clarity_score +
            evaluation.objectives_clarity_score +
            evaluation.methodology_soundness_score +
            evaluation.innovation_feasibility_score +
            evaluation.literature_review_score +
            evaluation.presentation_quality_score
        );
    };

    const getScoreColor = (score, max) => {
        const percentage = (score / max) * 100;
        if (percentage >= 80) return '#10B981';
        if (percentage >= 60) return '#F59E0B';
        return '#EF4444';
    };

    const handleSubmitEvaluation = async () => {
        try {
            // Validate scores
            const totalScore = calculateTotalScore();

            if (totalScore === 0) {
                alert('Please enter evaluation scores before submitting');
                return;
            }

            // Validate individual score ranges
            if (evaluation.problem_clarity_score < 0 || evaluation.problem_clarity_score > 20) {
                alert('Problem Clarity score must be between 0 and 20');
                return;
            }
            if (evaluation.objectives_clarity_score < 0 || evaluation.objectives_clarity_score > 15) {
                alert('Objectives Clarity score must be between 0 and 15');
                return;
            }
            if (evaluation.methodology_soundness_score < 0 || evaluation.methodology_soundness_score > 25) {
                alert('Methodology Soundness score must be between 0 and 25');
                return;
            }
            if (evaluation.innovation_feasibility_score < 0 || evaluation.innovation_feasibility_score > 20) {
                alert('Innovation/Feasibility score must be between 0 and 20');
                return;
            }
            if (evaluation.literature_review_score < 0 || evaluation.literature_review_score > 10) {
                alert('Literature Review score must be between 0 and 10');
                return;
            }
            if (evaluation.presentation_quality_score < 0 || evaluation.presentation_quality_score > 10) {
                alert('Presentation Quality score must be between 0 and 10');
                return;
            }

            // Get evaluation_id from URL params (passed from EvaluationsList)
            const evaluationId = new URLSearchParams(window.location.search).get('evaluation_id');

            if (!evaluationId) {
                alert('Evaluation ID not found. Please return to evaluations list.');
                return;
            }

            // Submit evaluation
            const response = await evaluationService.submitEvaluation(evaluationId, {
                problem_clarity: evaluation.problem_clarity_score,
                objectives_clarity: evaluation.objectives_clarity_score,
                methodology_soundness: evaluation.methodology_soundness_score,
                innovation_feasibility: evaluation.innovation_feasibility_score,
                literature_review: evaluation.literature_review_score,
                presentation_quality: evaluation.presentation_quality_score,
                comments: evaluation.comments,
                recommendation: evaluation.recommendation
            });

            if (response.success) {
                alert('Evaluation submitted successfully!');
                navigate('/supervisor/evaluate');
            } else {
                alert('Failed to submit evaluation: ' + (response.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error submitting evaluation:', error);
            alert('Failed to submit evaluation: ' + (error.response?.data?.error || error.message));
        }
    };

    const handleZoomIn = () => {
        setPdfZoom(prev => Math.min(prev + 10, 200));
    };

    const handleZoomOut = () => {
        setPdfZoom(prev => Math.max(prev - 10, 50));
    };

    const handlePreviousPage = () => {
        setCurrentPage(prev => Math.max(prev - 1, 1));
    };

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(prev + 1, totalPages));
    };

    const handleDownload = async () => {
        try {
            if (!proposalData?.document_url) {
                alert('No document available for download');
                return;
            }

            // Download using the document service
            const groupId = proposalData.group_id;
            const response = await proposalService.getGroupDocuments(groupId, 'proposal');

            if (response.success && response.documents.length > 0) {
                const doc = response.documents[0];
                const downloadUrl = await evaluationService.downloadProposalDocument(doc.document_id);

                // Open in new tab
                window.open(downloadUrl, '_blank');
            } else {
                alert('Document not found');
            }
        } catch (error) {
            console.error('Error downloading document:', error);
            alert('Failed to download document');
        }
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading proposal...</p>
            </div>
        );
    }

    const totalScore = calculateTotalScore();

    return (
        <div className="evaluation-page">
            <header className="evaluation-header">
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

            <aside className={`evaluation-sidebar ${isSidebarOpen ? 'open' : ''}`}>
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

            <main className="evaluation-main">
                <div className="page-header">
                    <div>
                        <h2>Proposal Evaluation</h2>
                        <p>{proposalData?.title}</p>
                    </div>
                    <button className="btn-back" onClick={() => navigate('/supervisor/dashboard')}>
                        <NavigateBefore /> Back to Dashboard
                    </button>
                </div>

                {/* Proposal Info Banner */}
                <div className="proposal-info-banner">
                    <div className="info-item">
                        <span className="info-label">Group:</span>
                        <span className="info-value">{proposalData?.group_name}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Domain:</span>
                        <span className="info-value">{proposalData?.domain}</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Students:</span>
                        <span className="info-value">{proposalData?.students?.length || 0} members</span>
                    </div>
                    <div className="info-item">
                        <span className="info-label">Plagiarism:</span>
                        <span className="info-value" style={{
                            color: proposalData?.plagiarism_score < 20 ? '#10B981' : '#F59E0B'
                        }}>
                            {proposalData?.plagiarism_score}%
                        </span>
                    </div>
                </div>

                {/* Split View Container */}
                <div className="split-view-container">
                    {/* Left Side - Document Viewer */}
                    <div className="document-viewer-section">
                        <div className="viewer-header">
                            <h3><Description /> Proposal Document</h3>
                            <div className="viewer-controls">
                                <button className="control-btn" onClick={handleZoomOut} title="Zoom Out">
                                    <ZoomOut />
                                </button>
                                <span className="zoom-level">{pdfZoom}%</span>
                                <button className="control-btn" onClick={handleZoomIn} title="Zoom In">
                                    <ZoomIn />
                                </button>
                                <div className="page-controls">
                                    <button className="control-btn" onClick={handlePreviousPage} disabled={currentPage === 1}>
                                        <NavigateBefore />
                                    </button>
                                    <span className="page-info">{currentPage} / {totalPages}</span>
                                    <button className="control-btn" onClick={handleNextPage} disabled={currentPage === totalPages}>
                                        <NavigateNext />
                                    </button>
                                </div>
                                <button className="control-btn download-btn" onClick={handleDownload} title="Download">
                                    <Download />
                                </button>
                            </div>
                        </div>
                        <div className="pdf-viewer proposal-content-viewer">
                            <div className="proposal-content">
                                <section className="content-section">
                                    <h3>Problem Statement</h3>
                                    <p>{proposalData?.problem_statement || 'No problem statement provided'}</p>
                                </section>

                                <section className="content-section">
                                    <h3>Objectives</h3>
                                    <p>{proposalData?.objectives || 'No objectives provided'}</p>
                                </section>

                                <section className="content-section">
                                    <h3>Methodology</h3>
                                    <p>{proposalData?.methodology || 'No methodology provided'}</p>
                                </section>

                                {proposalData?.expected_outcomes && (
                                    <section className="content-section">
                                        <h3>Expected Outcomes</h3>
                                        <p>{proposalData.expected_outcomes}</p>
                                    </section>
                                )}

                                {proposalData?.document_url && (
                                    <section className="content-section">
                                        <h3>Attached Document</h3>
                                        <button className="btn-download-doc" onClick={handleDownload}>
                                            <Download /> Download Full Proposal PDF
                                        </button>
                                    </section>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Evaluation Form */}
                    <div className="evaluation-form-section">
                        <div className="form-header">
                            <h3><Assignment /> Evaluation Rubric</h3>
                            <div className="total-score-display">
                                <span className="score-label">Total Score:</span>
                                <span className="score-value" style={{ color: getScoreColor(totalScore, 100) }}>
                                    {totalScore} / 100
                                </span>
                            </div>
                        </div>

                        <div className="evaluation-form">
                            {/* Score Inputs */}
                            <div className="score-group">
                                <label>
                                    <span className="score-label-text">Problem Clarity</span>
                                    <span className="score-max">(0-20)</span>
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="20"
                                    value={evaluation.problem_clarity_score}
                                    onChange={(e) => handleScoreChange('problem_clarity_score', e.target.value)}
                                    className="score-input"
                                />
                                <div className="score-bar">
                                    <div
                                        className="score-bar-fill"
                                        style={{
                                            width: `${(evaluation.problem_clarity_score / 20) * 100}%`,
                                            background: getScoreColor(evaluation.problem_clarity_score, 20)
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="score-group">
                                <label>
                                    <span className="score-label-text">Objectives Clarity</span>
                                    <span className="score-max">(0-15)</span>
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="15"
                                    value={evaluation.objectives_clarity_score}
                                    onChange={(e) => handleScoreChange('objectives_clarity_score', e.target.value)}
                                    className="score-input"
                                />
                                <div className="score-bar">
                                    <div
                                        className="score-bar-fill"
                                        style={{
                                            width: `${(evaluation.objectives_clarity_score / 15) * 100}%`,
                                            background: getScoreColor(evaluation.objectives_clarity_score, 15)
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="score-group">
                                <label>
                                    <span className="score-label-text">Methodology Soundness</span>
                                    <span className="score-max">(0-25)</span>
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="25"
                                    value={evaluation.methodology_soundness_score}
                                    onChange={(e) => handleScoreChange('methodology_soundness_score', e.target.value)}
                                    className="score-input"
                                />
                                <div className="score-bar">
                                    <div
                                        className="score-bar-fill"
                                        style={{
                                            width: `${(evaluation.methodology_soundness_score / 25) * 100}%`,
                                            background: getScoreColor(evaluation.methodology_soundness_score, 25)
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="score-group">
                                <label>
                                    <span className="score-label-text">Innovation / Feasibility</span>
                                    <span className="score-max">(0-20)</span>
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="20"
                                    value={evaluation.innovation_feasibility_score}
                                    onChange={(e) => handleScoreChange('innovation_feasibility_score', e.target.value)}
                                    className="score-input"
                                />
                                <div className="score-bar">
                                    <div
                                        className="score-bar-fill"
                                        style={{
                                            width: `${(evaluation.innovation_feasibility_score / 20) * 100}%`,
                                            background: getScoreColor(evaluation.innovation_feasibility_score, 20)
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="score-group">
                                <label>
                                    <span className="score-label-text">Literature Review</span>
                                    <span className="score-max">(0-10)</span>
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="10"
                                    value={evaluation.literature_review_score}
                                    onChange={(e) => handleScoreChange('literature_review_score', e.target.value)}
                                    className="score-input"
                                />
                                <div className="score-bar">
                                    <div
                                        className="score-bar-fill"
                                        style={{
                                            width: `${(evaluation.literature_review_score / 10) * 100}%`,
                                            background: getScoreColor(evaluation.literature_review_score, 10)
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="score-group">
                                <label>
                                    <span className="score-label-text">Presentation Quality</span>
                                    <span className="score-max">(0-10)</span>
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max="10"
                                    value={evaluation.presentation_quality_score}
                                    onChange={(e) => handleScoreChange('presentation_quality_score', e.target.value)}
                                    className="score-input"
                                />
                                <div className="score-bar">
                                    <div
                                        className="score-bar-fill"
                                        style={{
                                            width: `${(evaluation.presentation_quality_score / 10) * 100}%`,
                                            background: getScoreColor(evaluation.presentation_quality_score, 10)
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Comments */}
                            <div className="form-group">
                                <label>Comments / Feedback</label>
                                <textarea
                                    value={evaluation.comments}
                                    onChange={(e) => setEvaluation(prev => ({ ...prev, comments: e.target.value }))}
                                    placeholder="Provide detailed feedback on the proposal..."
                                    rows="6"
                                />
                            </div>

                            {/* Recommendation */}
                            <div className="form-group">
                                <label>Recommendation</label>
                                <select
                                    value={evaluation.recommendation}
                                    onChange={(e) => setEvaluation(prev => ({ ...prev, recommendation: e.target.value }))}
                                >
                                    <option value="approve">Approve</option>
                                    <option value="revision_required">Revision Required</option>
                                    <option value="reject">Reject</option>
                                </select>
                            </div>

                            {/* Submit Button */}
                            <div className="form-actions">
                                <button className="btn-cancel" onClick={() => navigate('/supervisor/dashboard')}>
                                    Cancel
                                </button>
                                <button
                                    className="btn-submit"
                                    onClick={handleSubmitEvaluation}
                                    disabled={totalScore === 0}
                                >
                                    <CheckCircle /> Submit Evaluation
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Evaluation;
