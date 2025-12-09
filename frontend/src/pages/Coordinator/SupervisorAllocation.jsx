import {
    AccessTime,
    Assignment,
    AutoAwesome,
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
    PersonAdd,
    PersonOutline,
    Settings,
    SupervisorAccount
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import supervisionService from '../../services/supervisionService';
import './SupervisorAllocation.css';

const SupervisorAllocation = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [groups, setGroups] = useState([]);
    const [supervisors, setSupervisors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [selectedSupervisor, setSelectedSupervisor] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showAutoAssignModal, setShowAutoAssignModal] = useState(false);
    const [autoAssignResults, setAutoAssignResults] = useState(null);
    const [isAutoAssigning, setIsAutoAssigning] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchGroups();
        fetchSupervisors();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchGroups = async () => {
        try {
            setIsLoading(true);
            const response = await supervisionService.getUnassignedGroups();

            if (response.success) {
                // Format groups for display
                const formattedGroups = response.groups.map(group => ({
                    group_id: group.group_id,
                    proposal_id: group.proposal_id,
                    title: group.project_title,
                    domain: group.domain,
                    status: group.proposal_status || 'approved',
                    proposal_status: group.proposal_status,
                    supervisor_assigned: false,
                    students: group.members,
                    members_count: group.members_count,
                    approval_date: group.approval_date
                }));
                setGroups(formattedGroups);
            }
            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching groups:', error);
            setIsLoading(false);
        }
    };

    const fetchSupervisors = async () => {
        try {
            const response = await supervisionService.getAvailableFaculty();

            if (response.success) {
                setSupervisors(response.faculty);
            }
        } catch (error) {
            console.error('Error fetching supervisors:', error);
        }
    };

    const handleAutoAssign = async () => {
        try {
            setIsAutoAssigning(true);
            const response = await supervisionService.autoAssign('expertise_match');

            if (response.success) {
                setAutoAssignResults(response);
                setShowAutoAssignModal(true);
                // Refresh groups list
                fetchGroups();
                fetchSupervisors();
            } else {
                alert(response.error || 'Auto-assignment failed');
            }
        } catch (error) {
            console.error('Auto-assign error:', error);
            alert(error.response?.data?.error || 'Auto-assignment failed');
        } finally {
            setIsAutoAssigning(false);
        }
    };

    const handleAssignSupervisor = async () => {
        if (!selectedSupervisor) {
            alert('Please select a supervisor');
            return;
        }

        try {
            const response = await supervisionService.assignSupervisor(
                selectedGroup.group_id,
                parseInt(selectedSupervisor)
            );

            if (response.success) {
                alert('Supervisor assigned successfully!');
                setShowAssignModal(false);
                setSelectedSupervisor('');
                setSelectedGroup(null);
                fetchGroups();
                fetchSupervisors();
            } else {
                alert(response.error || 'Failed to assign supervisor');
            }
        } catch (error) {
            console.error('Error assigning supervisor:', error);
            alert(error.response?.data?.error || 'Failed to assign supervisor');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const filteredGroups = filterStatus === 'all'
        ? groups
        : filterStatus === 'assigned'
            ? groups.filter(g => g.supervisor_assigned)
            : groups.filter(g => !g.supervisor_assigned);

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading allocation data...</p>
            </div>
        );
    }

    return (
        <div className="supervisor-allocation">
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
                        <span className="notification-badge">2</span>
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
                    <button className="nav-item active" onClick={() => navigate('/coordinator/allocation')}>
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
                <div className="page-header-wrapper">
                    <div className="page-header-content">
                        <h2>Supervisor Allocation</h2>
                        <p>Assign supervisors to approved project groups</p>
                    </div>
                    <button
                        className="btn-auto-assign"
                        onClick={handleAutoAssign}
                        disabled={isAutoAssigning || groups.length === 0}
                    >
                        <AutoAwesome /> {isAutoAssigning ? 'Running...' : 'Auto-Assign Supervisors'}
                    </button>
                </div>

                <div className="filter-bar">
                    <button
                        className={filterStatus === 'all' ? 'active' : ''}
                        onClick={() => setFilterStatus('all')}
                    >
                        All Groups ({groups.length})
                    </button>
                    <button
                        className={filterStatus === 'assigned' ? 'active' : ''}
                        onClick={() => setFilterStatus('assigned')}
                    >
                        Assigned ({groups.filter(g => g.supervisor_assigned).length})
                    </button>
                    <button
                        className={filterStatus === 'unassigned' ? 'active' : ''}
                        onClick={() => setFilterStatus('unassigned')}
                    >
                        Unassigned ({groups.filter(g => !g.supervisor_assigned).length})
                    </button>
                </div>

                <div className="allocation-grid">
                    {filteredGroups.map((group) => (
                        <motion.div
                            key={group.group_id}
                            className="allocation-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="allocation-card-header">
                                <div>
                                    <h3>{group.title}</h3>
                                    <p className="group-info">
                                        <Group /> Group {group.group_id}
                                        {group.proposal_status === 'not_submitted' && (
                                            <span style={{ marginLeft: '10px', fontSize: '12px', color: '#F59E0B' }}>
                                                (No proposal yet)
                                            </span>
                                        )}
                                    </p>
                                </div>
                                {group.supervisor_assigned ? (
                                    <span className="status-badge assigned">
                                        <CheckCircle /> Assigned
                                    </span>
                                ) : (
                                    <span className="status-badge unassigned">
                                        Unassigned
                                    </span>
                                )}
                            </div>

                            <div className="allocation-card-body">
                                <div className="students-section">
                                    <h4>Students</h4>
                                    <ul className="students-list">
                                        {group.students.map((student, index) => (
                                            <li key={index}>
                                                <PersonOutline />
                                                <div>
                                                    <span className="student-name">{student.name}</span>
                                                    <span className="student-reg">{student.registration}</span>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {group.supervisor_assigned && (
                                    <div className="supervisor-section">
                                        <h4>Assigned Supervisor</h4>
                                        <div className="supervisor-info">
                                            <SupervisorAccount />
                                            <span>{group.supervisor_name}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="allocation-card-actions">
                                {!group.supervisor_assigned ? (
                                    <button
                                        className="btn-primary"
                                        onClick={() => {
                                            setSelectedGroup(group);
                                            setShowAssignModal(true);
                                        }}
                                    >
                                        <PersonAdd /> Assign Supervisor
                                    </button>
                                ) : (
                                    <button className="btn-secondary">
                                        <SupervisorAccount /> View Details
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filteredGroups.length === 0 && (
                    <div className="empty-state">
                        <SupervisorAccount style={{ fontSize: 64, color: '#CBD5E1' }} />
                        <h3>No groups found</h3>
                        <p>There are no groups matching the selected filter</p>
                    </div>
                )}
            </main>

            {/* Assign Supervisor Modal */}
            {showAssignModal && (
                <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Assign Supervisor</h3>
                            <button className="close-btn" onClick={() => setShowAssignModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <p className="modal-description">
                                Select a supervisor for: <strong>{selectedGroup?.title}</strong>
                            </p>

                            <div className="form-group">
                                <label>Supervisor</label>
                                <select
                                    value={selectedSupervisor}
                                    onChange={(e) => setSelectedSupervisor(e.target.value)}
                                    className="supervisor-select"
                                >
                                    <option value="">Select Supervisor</option>
                                    {supervisors.map((supervisor) => (
                                        <option key={supervisor.faculty_id} value={supervisor.faculty_id}>
                                            {supervisor.name} - {supervisor.designation} ({supervisor.department})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="group-details">
                                <h4>Group Details</h4>
                                <div className="detail-item">
                                    <strong>Group ID:</strong>
                                    <span>{selectedGroup?.group_id}</span>
                                </div>
                                <div className="detail-item">
                                    <strong>Students:</strong>
                                    <span>{selectedGroup?.students.length}</span>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowAssignModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleAssignSupervisor}
                                disabled={!selectedSupervisor}
                            >
                                <PersonAdd /> Assign Supervisor
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Auto-Assign Results Modal */}
            {showAutoAssignModal && autoAssignResults && (
                <div className="modal-overlay" onClick={() => setShowAutoAssignModal(false)}>
                    <motion.div
                        className="modal-content modal-large"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Auto-Assignment Results</h3>
                            <button className="close-btn" onClick={() => setShowAutoAssignModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="results-summary">
                                <CheckCircle style={{ color: '#10B981', fontSize: 48 }} />
                                <h4>Successfully Assigned {autoAssignResults.count} Groups</h4>
                                <p>{autoAssignResults.message}</p>
                            </div>

                            <div className="assignments-list">
                                {autoAssignResults.assignments && autoAssignResults.assignments.map((assignment, index) => (
                                    <motion.div
                                        key={assignment.group_id}
                                        className="assignment-card"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.1 }}
                                    >
                                        <div className="assignment-info">
                                            <div className="assignment-group">
                                                <Group />
                                                <div>
                                                    <h5>Group {assignment.group_id}</h5>
                                                    <p>{assignment.project_title}</p>
                                                </div>
                                            </div>
                                            <div className="assignment-arrow">→</div>
                                            <div className="assignment-supervisor">
                                                <SupervisorAccount />
                                                <div>
                                                    <h5>{assignment.supervisor_name}</h5>
                                                    <p>Match Score: {assignment.match_score}%</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="match-score-bar">
                                            <div
                                                className="match-score-fill"
                                                style={{
                                                    width: `${assignment.match_score}%`,
                                                    background: assignment.match_score >= 80 ? '#10B981' : assignment.match_score >= 60 ? '#F59E0B' : '#EF4444'
                                                }}
                                            />
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-primary" onClick={() => setShowAutoAssignModal(false)}>
                                <CheckCircle /> Done
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default SupervisorAllocation;
