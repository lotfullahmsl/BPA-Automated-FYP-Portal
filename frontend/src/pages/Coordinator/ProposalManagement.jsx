import {
    AccessTime,
    Assignment,
    CheckCircle,
    Close,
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
    Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import './ProposalManagement.css';

const ProposalManagement = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [proposals, setProposals] = useState([]);
    const [filteredProposals, setFilteredProposals] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedProposal, setSelectedProposal] = useState(null);
    const [showAssignPanelModal, setShowAssignPanelModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [facultyMembers, setFacultyMembers] = useState([]);
    const [selectedEvaluators, setSelectedEvaluators] = useState([]);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchProposals();
        fetchFaculty();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (statusFilter === 'all') {
            setFilteredProposals(proposals);
        } else {
            setFilteredProposals(proposals.filter(p => p.status === statusFilter));
        }
    }, [statusFilter, proposals]);

    const fetchProposals = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/coordinator/proposals', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setProposals(data.proposals);
                setFilteredProposals(data.proposals);
            }
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching proposals:', error);
            setIsLoading(false);
        }
    };

    const fetchFaculty = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/coordinator/faculty', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setFacultyMembers(data.faculty);
            }
        } catch (error) {
            console.error('Error fetching faculty:', error);
        }
    };

    const handleAssignPanel = async () => {
        if (selectedEvaluators.length < 2 || selectedEvaluators.length > 3) {
            alert('Please select 2-3 evaluators');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/coordinator/proposals/${selectedProposal.proposal_id}/assign-panel`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    evaluator_ids: selectedEvaluators
                })
            });

            const data = await response.json();

            if (data.success) {
                alert('Panel assigned successfully!');
                setShowAssignPanelModal(false);
                setSelectedEvaluators([]);
                fetchProposals();
            } else {
                alert(data.error || 'Failed to assign panel');
            }
        } catch (error) {
            console.error('Error assigning panel:', error);
            alert('Failed to assign panel');
        }
    };

    const handleApproveProposal = async (proposalId) => {
        if (!window.confirm('Are you sure you want to approve this proposal?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/coordinator/proposals/${proposalId}/approve`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                alert(`Proposal approved! Average score: ${data.average_score}`);
                fetchProposals();
            } else {
                alert(data.error || 'Failed to approve proposal');
            }
        } catch (error) {
            console.error('Error approving proposal:', error);
            alert('Failed to approve proposal');
        }
    };

    const handleRejectProposal = async () => {
        if (!rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/coordinator/proposals/${selectedProposal.proposal_id}/reject`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    rejection_reason: rejectionReason
                })
            });

            const data = await response.json();

            if (data.success) {
                alert('Proposal rejected');
                setShowRejectModal(false);
                setRejectionReason('');
                fetchProposals();
            } else {
                alert(data.error || 'Failed to reject proposal');
            }
        } catch (error) {
            console.error('Error rejecting proposal:', error);
            alert('Failed to reject proposal');
        }
    };

    const handleViewDocument = (proposal) => {
        if (!proposal.document?.document_id) {
            alert('No document available for this proposal');
            return;
        }

        // Open document viewer in new tab
        const viewerUrl = `/coordinator/document/${proposal.document.document_id}`;
        window.open(viewerUrl, '_blank');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'submitted': { color: '#3B82F6', label: 'Submitted' },
            'under_review': { color: '#F59E0B', label: 'Under Review' },
            'approved': { color: '#10B981', label: 'Approved' },
            'rejected': { color: '#EF4444', label: 'Rejected' }
        };

        const config = statusConfig[status] || { color: '#64748B', label: status };

        return (
            <span className="status-badge" style={{ background: config.color }}>
                {config.label}
            </span>
        );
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
        <div className="proposal-management">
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
                        <span className="notification-badge">5</span>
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
                    <button className="nav-item active" onClick={() => navigate('/coordinator/proposals')}>
                        <Description /> <span>Proposals</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/defenses')}>
                        <Event /> <span>Defenses</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/allocation')}>
                        <SupervisorAccount /> <span>Allocation</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/grades')}>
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
                <div className="page-header">
                    <div>
                        <h2>Proposal Management</h2>
                        <p>Review, assign panels, and approve proposals</p>
                    </div>
                </div>

                <div className="filter-bar">
                    <button
                        className={statusFilter === 'all' ? 'active' : ''}
                        onClick={() => setStatusFilter('all')}
                    >
                        All ({proposals.length})
                    </button>
                    <button
                        className={statusFilter === 'submitted' ? 'active' : ''}
                        onClick={() => setStatusFilter('submitted')}
                    >
                        Submitted ({proposals.filter(p => p.status === 'submitted').length})
                    </button>
                    <button
                        className={statusFilter === 'under_review' ? 'active' : ''}
                        onClick={() => setStatusFilter('under_review')}
                    >
                        Under Review ({proposals.filter(p => p.status === 'under_review').length})
                    </button>
                    <button
                        className={statusFilter === 'approved' ? 'active' : ''}
                        onClick={() => setStatusFilter('approved')}
                    >
                        Approved ({proposals.filter(p => p.status === 'approved').length})
                    </button>
                    <button
                        className={statusFilter === 'rejected' ? 'active' : ''}
                        onClick={() => setStatusFilter('rejected')}
                    >
                        Rejected ({proposals.filter(p => p.status === 'rejected').length})
                    </button>
                </div>

                <div className="proposals-grid">
                    {filteredProposals.map((proposal) => (
                        <motion.div
                            key={proposal.proposal_id}
                            className="proposal-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="proposal-header">
                                <div>
                                    <h3>{proposal.title}</h3>
                                    <p className="group-info">
                                        <Group /> Group {proposal.group_id}
                                    </p>
                                </div>
                                {getStatusBadge(proposal.status)}
                            </div>

                            <div className="proposal-body">
                                <p className="proposal-description">{proposal.description}</p>

                                <div className="proposal-meta">
                                    <div className="meta-item">
                                        <strong>Submitted:</strong>
                                        <span>{new Date(proposal.submission_date).toLocaleDateString()}</span>
                                    </div>
                                    {proposal.students && (
                                        <div className="meta-item">
                                            <strong>Students:</strong>
                                            <span>{proposal.students.map(s => s.name).join(', ')}</span>
                                        </div>
                                    )}
                                    {proposal.evaluation_status && (
                                        <div className="meta-item">
                                            <strong>Evaluations:</strong>
                                            <span>
                                                {proposal.evaluation_status.completed_evaluations}/{proposal.evaluation_status.total_evaluators}
                                                {proposal.evaluation_status.average_score && ` (Avg: ${proposal.evaluation_status.average_score})`}
                                            </span>
                                        </div>
                                    )}
                                    {proposal.plagiarism && (
                                        <div className="meta-item">
                                            <strong>Plagiarism:</strong>
                                            <span style={{ color: parseFloat(proposal.plagiarism.similarity_score) > 25 ? '#EF4444' : '#10B981' }}>
                                                {proposal.plagiarism.similarity_score}%
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="proposal-actions">
                                {proposal.status === 'submitted' && (
                                    <button
                                        className="btn-primary"
                                        onClick={() => {
                                            setSelectedProposal(proposal);
                                            setShowAssignPanelModal(true);
                                        }}
                                    >
                                        <SupervisorAccount /> Assign Panel
                                    </button>
                                )}
                                {proposal.status === 'under_review' && proposal.evaluation_status?.completed_evaluations === proposal.evaluation_status?.total_evaluators && (
                                    <>
                                        <button
                                            className="btn-success"
                                            onClick={() => handleApproveProposal(proposal.proposal_id)}
                                        >
                                            <CheckCircle /> Approve
                                        </button>
                                        <button
                                            className="btn-danger"
                                            onClick={() => {
                                                setSelectedProposal(proposal);
                                                setShowRejectModal(true);
                                            }}
                                        >
                                            <Close /> Reject
                                        </button>
                                    </>
                                )}
                                <button
                                    className="btn-secondary view-document-btn"
                                    onClick={() => handleViewDocument(proposal)}
                                    disabled={!proposal.document?.document_id}
                                >
                                    <Visibility /> View Document
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filteredProposals.length === 0 && (
                    <div className="empty-state">
                        <Description style={{ fontSize: 64, color: '#CBD5E1' }} />
                        <h3>No proposals found</h3>
                        <p>There are no proposals matching the selected filter</p>
                    </div>
                )}
            </main>

            {/* Assign Panel Modal */}
            {showAssignPanelModal && (
                <div className="modal-overlay" onClick={() => setShowAssignPanelModal(false)}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Assign Panel Members</h3>
                            <button className="close-btn" onClick={() => setShowAssignPanelModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <p className="modal-description">
                                Select 2-3 faculty members to evaluate: <strong>{selectedProposal?.title}</strong>
                            </p>

                            <div className="faculty-list">
                                {facultyMembers.map((faculty) => (
                                    <div
                                        key={faculty.faculty_id}
                                        className={`faculty-item ${selectedEvaluators.includes(faculty.faculty_id) ? 'selected' : ''}`}
                                        onClick={() => {
                                            if (selectedEvaluators.includes(faculty.faculty_id)) {
                                                setSelectedEvaluators(selectedEvaluators.filter(id => id !== faculty.faculty_id));
                                            } else if (selectedEvaluators.length < 3) {
                                                setSelectedEvaluators([...selectedEvaluators, faculty.faculty_id]);
                                            }
                                        }}
                                    >
                                        <div className="faculty-info">
                                            <h4>{faculty.name}</h4>
                                            <p>{faculty.designation} - {faculty.department}</p>
                                            {faculty.expertise_areas && (
                                                <p className="expertise">{faculty.expertise_areas}</p>
                                            )}
                                        </div>
                                        {selectedEvaluators.includes(faculty.faculty_id) && (
                                            <CheckCircle style={{ color: '#10B981' }} />
                                        )}
                                    </div>
                                ))}
                            </div>

                            <p className="selection-count">
                                Selected: {selectedEvaluators.length}/3
                            </p>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowAssignPanelModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleAssignPanel}
                                disabled={selectedEvaluators.length < 2 || selectedEvaluators.length > 3}
                            >
                                Assign Panel
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Reject Proposal</h3>
                            <button className="close-btn" onClick={() => setShowRejectModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <p className="modal-description">
                                Provide a reason for rejecting: <strong>{selectedProposal?.title}</strong>
                            </p>

                            <textarea
                                className="rejection-textarea"
                                placeholder="Enter rejection reason..."
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                rows={6}
                            />
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowRejectModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn-danger"
                                onClick={handleRejectProposal}
                                disabled={!rejectionReason.trim()}
                            >
                                Reject Proposal
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default ProposalManagement;
