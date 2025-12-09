import {
    AccessTime,
    Add,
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
    Room,
    Settings,
    SupervisorAccount,
    Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import defenseService from '../../services/defenseService';
import './DefenseManagement.css';

const DefenseManagement = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [defenses, setDefenses] = useState([]);
    const [unscheduledGroups, setUnscheduledGroups] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [showPanelModal, setShowPanelModal] = useState(false);
    const [selectedDefense, setSelectedDefense] = useState(null);
    const [facultyMembers, setFacultyMembers] = useState([]);
    const [selectedPanelMembers, setSelectedPanelMembers] = useState([]);
    const [eligibleGroups, setEligibleGroups] = useState([]);
    const [formData, setFormData] = useState({
        proposal_id: '',
        defense_type: 'srs',
        defense_date: '',
        defense_time: '',
        location: '',
        duration_minutes: 60
    });

    const defenseTypes = [
        { value: 'proposal', label: 'Proposal Defense', weight: 10, color: '#8B5CF6' },
        { value: 'srs', label: 'SRS Defense', weight: 10, color: '#EC4899' },
        { value: 'initial', label: 'Initial Defense', weight: 10, color: '#3B82F6' },
        { value: 'midterm', label: 'Midterm Defense', weight: 15, color: '#F59E0B' },
        { value: 'final', label: 'Final Defense', weight: 25, color: '#10B981' },
        { value: 'thesis', label: 'Thesis Evaluation', weight: 10, color: '#6366F1' }
    ];

    const rooms = [
        'Room D-201', 'Room D-202', 'Room D-205', 'Room D-230',
        'Lab A-101', 'Lab A-102', 'Conference Room', 'Auditorium'
    ];

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchDefenses();
        fetchFaculty();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    // Fetch eligible groups when defense type changes or modal opens
    useEffect(() => {
        if (showScheduleModal && formData.defense_type) {
            fetchEligibleGroups(formData.defense_type);
        }
    }, [showScheduleModal, formData.defense_type]);

    const fetchDefenses = async () => {
        try {
            setIsLoading(true);

            // Fetch ALL proposals from coordinator endpoint
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/coordinator/proposals', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const proposalsData = await response.json();

            if (proposalsData.success) {
                const allProposals = proposalsData.proposals || [];

                // Fetch ALL defenses for each proposal (proposal, srs, initial, midterm, final)
                const defensesData = [];
                const unscheduled = [];

                for (const proposal of allProposals) {
                    try {
                        // Fetch all defenses for this group
                        const groupDefensesResponse = await defenseService.getGroupDefenses(proposal.group_id);

                        if (groupDefensesResponse.success && groupDefensesResponse.defenses && groupDefensesResponse.defenses.length > 0) {
                            // Add all defenses for this group
                            groupDefensesResponse.defenses.forEach(defense => {
                                defensesData.push({
                                    ...defense,
                                    title: proposal.title,
                                    group_id: proposal.group_id,
                                    panel_count: defense.panel_members?.length || 0,
                                    panel_members: defense.panel_members || []
                                });
                            });
                        } else {
                            // No defenses scheduled for this proposal
                            unscheduled.push({
                                group_id: proposal.group_id,
                                proposal_id: proposal.proposal_id,
                                title: proposal.title
                            });
                        }
                    } catch (err) {
                        // No defense found - add to unscheduled
                        unscheduled.push({
                            group_id: proposal.group_id,
                            proposal_id: proposal.proposal_id,
                            title: proposal.title
                        });
                    }
                }

                setDefenses(defensesData);
                setUnscheduledGroups(unscheduled);
            }

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching defenses:', error);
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

    const fetchEligibleGroups = async (defenseType) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/defenses/eligible-groups/${defenseType}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                setEligibleGroups(data.groups);
            } else {
                setEligibleGroups([]);
            }
        } catch (error) {
            console.error('Error fetching eligible groups:', error);
            setEligibleGroups([]);
        }
    };

    const handleScheduleDefense = async () => {
        if (!formData.proposal_id || !formData.defense_date || !formData.defense_time || !formData.location) {
            alert('Please fill all required fields');
            return;
        }

        try {
            const response = await defenseService.scheduleDefense(formData);

            if (response.success) {
                alert('Defense scheduled successfully!');
                setShowScheduleModal(false);
                setFormData({
                    proposal_id: '',
                    defense_type: 'initial',
                    defense_date: '',
                    defense_time: '',
                    location: '',
                    duration_minutes: 60
                });
                fetchDefenses();
            } else {
                // Check for conflicts
                if (response.conflicts && response.conflicts.length > 0) {
                    const conflictMessages = response.conflicts.map(c => c.message).join('\n');
                    alert(`Scheduling conflicts detected:\n\n${conflictMessages}`);
                } else {
                    alert(response.error || 'Failed to schedule defense');
                }
            }
        } catch (error) {
            console.error('Error scheduling defense:', error);
            alert('Failed to schedule defense');
        }
    };

    const handleAssignPanel = async () => {
        if (selectedPanelMembers.length < 3 || selectedPanelMembers.length > 5) {
            alert('Please select 3-5 panel members');
            return;
        }

        try {
            const panelData = selectedPanelMembers.map((facultyId, index) => ({
                faculty_id: facultyId,
                role: index === 0 ? 'chair' : 'internal_examiner'
            }));

            const response = await defenseService.assignPanel(selectedDefense.defense_id, panelData);

            if (response.success) {
                alert('Panel assigned successfully! Notifications sent to panel members.');
                setShowPanelModal(false);
                setSelectedPanelMembers([]);
                setSelectedDefense(null);
                fetchDefenses();
            } else {
                alert(response.error || 'Failed to assign panel');
            }
        } catch (error) {
            console.error('Error assigning panel:', error);
            alert('Failed to assign panel');
        }
    };

    const handleMarkCompleted = async (defense) => {
        if (!window.confirm('Mark this defense as completed? This will enable panel members to submit evaluations.')) {
            return;
        }

        try {
            const response = await defenseService.markDefenseCompleted(defense.defense_id);

            if (response.success) {
                alert('Defense marked as completed! Panel members have been notified to submit evaluations.');
                fetchDefenses();
            } else {
                alert(response.error || 'Failed to mark defense as completed');
            }
        } catch (error) {
            console.error('Error marking defense as completed:', error);
            alert(error.response?.data?.error || 'Failed to mark defense as completed');
        }
    };

    const handleFinalizeDefense = async (defense) => {
        if (!window.confirm(`Finalize this defense? This will calculate the average score and determine the final result (Pass/Fail).`)) {
            return;
        }

        try {
            const response = await defenseService.finalizeDefense(defense.defense_id);

            if (response.success) {
                alert(`Defense finalized successfully!\n\nResult: ${response.result.toUpperCase()}\nAverage Score: ${response.average_score}/100\n\nStudents have been notified.`);
                fetchDefenses();
            } else {
                alert(response.error || 'Failed to finalize defense');
            }
        } catch (error) {
            console.error('Error finalizing defense:', error);
            alert(error.response?.data?.error || 'Failed to finalize defense');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const getDefenseTypeColor = (type) => {
        const typeConfig = defenseTypes.find(t => t.value === type);
        return typeConfig ? typeConfig.color : '#64748B';
    };

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading defenses...</p>
            </div>
        );
    }

    return (
        <div className="defense-management">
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
                    <button className="nav-item active" onClick={() => navigate('/coordinator/defenses')}>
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
                <div className="page-header-wrapper">
                    <div className="page-header-content">
                        <h2>Defense Management</h2>
                        <p>Schedule and manage defense sessions</p>
                    </div>
                    <button className="btn-schedule-defense" onClick={() => setShowScheduleModal(true)}>
                        <Add /> Schedule Defense
                    </button>
                </div>

                <div className="defense-layout">
                    {/* Scheduled Defenses */}
                    <div className="defenses-section">
                        <div className="defenses-list">
                            {defenses.map((defense) => (
                                <motion.div
                                    key={defense.defense_id}
                                    className="defense-card"
                                    style={{ borderLeftColor: getDefenseTypeColor(defense.defense_type) }}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div className="defense-card-header">
                                        <div>
                                            <h4>{defense.title}</h4>
                                            <p className="group-info">
                                                <Group /> Group {defense.group_id}
                                            </p>
                                        </div>
                                        <span
                                            className="defense-type-badge"
                                            style={{ background: getDefenseTypeColor(defense.defense_type) }}
                                        >
                                            {defenseTypes.find(t => t.value === defense.defense_type)?.label}
                                        </span>
                                    </div>

                                    <div className="defense-card-body">
                                        <div className="defense-info">
                                            <div className="info-item">
                                                <Event />
                                                <span>{new Date(defense.defense_date).toLocaleDateString()} at {defense.defense_time}</span>
                                            </div>
                                            <div className="info-item">
                                                <Room />
                                                <span>{defense.location}</span>
                                            </div>
                                            <div className="info-item">
                                                <AccessTime />
                                                <span>{defense.duration_minutes} minutes</span>
                                            </div>
                                            <div className="info-item">
                                                <SupervisorAccount />
                                                <span>{defense.panel_count || 0} panel members</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="defense-card-actions">
                                        {(!defense.panel_count || defense.panel_count === 0) && defense.defense_type !== 'srs' && (
                                            <button
                                                className="btn-primary"
                                                onClick={() => {
                                                    setSelectedDefense(defense);
                                                    setShowPanelModal(true);
                                                }}
                                            >
                                                <SupervisorAccount /> Assign Panel
                                            </button>
                                        )}
                                        {defense.defense_type === 'srs' && defense.panel_count >= 1 && (
                                            <div className="info-badge" style={{ background: '#EC4899', color: 'white', padding: '8px 16px', borderRadius: '6px', fontSize: '13px' }}>
                                                ✓ Supervisor Auto-Assigned
                                            </div>
                                        )}
                                        {defense.defense_type === 'srs' && defense.status === 'scheduled' && defense.evaluations_count === 0 && (
                                            <div className="info-badge" style={{ background: '#F59E0B', color: 'white', padding: '8px 16px', borderRadius: '6px', fontSize: '13px' }}>
                                                ⏳ Awaiting Supervisor Evaluation
                                            </div>
                                        )}
                                        {defense.status === 'scheduled' && defense.presentation_file_id && (
                                            <button
                                                className="btn-success"
                                                onClick={() => handleMarkCompleted(defense)}
                                            >
                                                <CheckCircle /> Mark as Completed
                                            </button>
                                        )}
                                        {defense.status === 'completed' && !defense.result && (
                                            defense.evaluations_count >= defense.panel_count ||
                                            (defense.defense_type === 'srs' && defense.evaluations_count >= 1)
                                        ) && (
                                                <button
                                                    className="btn-warning"
                                                    onClick={() => handleFinalizeDefense(defense)}
                                                    style={{ background: '#F59E0B' }}
                                                >
                                                    <Assignment /> Finalize Defense
                                                </button>
                                            )}
                                        {defense.result && (
                                            <div className="defense-result">
                                                <span className={`result-badge ${defense.result}`}>
                                                    {defense.result === 'pass' ? '✓ PASS' : '✗ FAIL'}
                                                </span>
                                                <span className="result-score">{defense.average_score}/100</span>
                                            </div>
                                        )}
                                        <button className="btn-secondary">
                                            <Visibility /> View Details
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {defenses.length === 0 && (
                            <div className="empty-state">
                                <Event style={{ fontSize: 64, color: '#CBD5E1' }} />
                                <h3>No defenses scheduled</h3>
                                <p>Click "Schedule Defense" to add a new defense session</p>
                            </div>
                        )}
                    </div>

                    {/* Unscheduled Groups */}
                    <div className="unscheduled-sidebar">
                        <div className="sidebar-header">
                            <h3>Unscheduled Groups</h3>
                        </div>
                        <div className="unscheduled-list">
                            {unscheduledGroups.map((group) => (
                                <motion.div
                                    key={group.group_id}
                                    className="unscheduled-card"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                >
                                    <div className="unscheduled-icon">
                                        <Group />
                                    </div>
                                    <div className="unscheduled-info">
                                        <h4>Group {group.group_id}</h4>
                                        <p>{group.title}</p>
                                    </div>
                                    <button
                                        className="btn-schedule"
                                        onClick={() => {
                                            setFormData({ ...formData, proposal_id: group.proposal_id });
                                            setShowScheduleModal(true);
                                        }}
                                    >
                                        <Add />
                                    </button>
                                </motion.div>
                            ))}
                        </div>

                        {unscheduledGroups.length === 0 && (
                            <div className="empty-state-small">
                                <p>All groups scheduled</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Schedule Defense Modal */}
            {showScheduleModal && (
                <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Schedule Defense</h3>
                            <button className="close-btn" onClick={() => setShowScheduleModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="form-group">
                                <label>Group</label>
                                <select
                                    value={formData.proposal_id}
                                    onChange={(e) => setFormData({ ...formData, proposal_id: e.target.value })}
                                >
                                    <option value="">Select Group</option>
                                    {eligibleGroups.map((group) => (
                                        <option key={group.group_id} value={group.proposal_id}>
                                            Group {group.group_id} - {group.title}
                                        </option>
                                    ))}
                                </select>
                                {eligibleGroups.length === 0 && formData.defense_type && (
                                    <p className="helper-text">No groups eligible for {formData.defense_type} defense yet</p>
                                )}
                            </div>

                            <div className="form-group">
                                <label>Defense Type</label>
                                <div className="defense-type-selector">
                                    {defenseTypes.map((type) => (
                                        <button
                                            key={type.value}
                                            className={formData.defense_type === type.value ? 'active' : ''}
                                            style={{ borderColor: type.color }}
                                            onClick={() => setFormData({ ...formData, defense_type: type.value })}
                                        >
                                            {type.label}
                                            {type.weight && <span className="weight">({type.weight}%)</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Date</label>
                                    <input
                                        type="date"
                                        value={formData.defense_date}
                                        onChange={(e) => setFormData({ ...formData, defense_date: e.target.value })}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Time</label>
                                    <input
                                        type="time"
                                        value={formData.defense_time}
                                        onChange={(e) => setFormData({ ...formData, defense_time: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Room</label>
                                <select
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                >
                                    <option value="">Select Room</option>
                                    {rooms.map((room) => (
                                        <option key={room} value={room}>{room}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Duration (minutes)</label>
                                <input
                                    type="number"
                                    value={formData.duration_minutes}
                                    onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                                    min="30"
                                    max="180"
                                    step="15"
                                />
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowScheduleModal(false)}>
                                Cancel
                            </button>
                            <button className="btn-primary" onClick={handleScheduleDefense}>
                                <Event /> Schedule Defense
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Assign Panel Modal */}
            {showPanelModal && (
                <div className="modal-overlay" onClick={() => setShowPanelModal(false)}>
                    <motion.div
                        className="modal-content"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="modal-header">
                            <h3>Assign Panel Members</h3>
                            <button className="close-btn" onClick={() => setShowPanelModal(false)}>
                                <Close />
                            </button>
                        </div>

                        <div className="modal-body">
                            <p className="modal-description">
                                Select 3-5 faculty members for: <strong>{selectedDefense?.title}</strong>
                            </p>

                            <div className="faculty-list">
                                {facultyMembers.map((faculty) => (
                                    <div
                                        key={faculty.faculty_id}
                                        className={`faculty-item ${selectedPanelMembers.includes(faculty.faculty_id) ? 'selected' : ''}`}
                                        onClick={() => {
                                            if (selectedPanelMembers.includes(faculty.faculty_id)) {
                                                setSelectedPanelMembers(selectedPanelMembers.filter(id => id !== faculty.faculty_id));
                                            } else if (selectedPanelMembers.length < 5) {
                                                setSelectedPanelMembers([...selectedPanelMembers, faculty.faculty_id]);
                                            }
                                        }}
                                    >
                                        <div className="faculty-info">
                                            <h4>{faculty.name}</h4>
                                            <p>{faculty.designation} - {faculty.department}</p>
                                        </div>
                                        {selectedPanelMembers.includes(faculty.faculty_id) && (
                                            <span className="panel-role">
                                                {selectedPanelMembers.indexOf(faculty.faculty_id) === 0 ? 'Chair' : 'Member'}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <p className="selection-count">
                                Selected: {selectedPanelMembers.length}/5 (First selected will be Chair)
                            </p>
                        </div>

                        <div className="modal-footer">
                            <button className="btn-secondary" onClick={() => setShowPanelModal(false)}>
                                Cancel
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleAssignPanel}
                                disabled={selectedPanelMembers.length < 3 || selectedPanelMembers.length > 5}
                            >
                                Assign Panel
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default DefenseManagement;
