import {
    AccessTime,
    Add,
    Assignment,
    Book,
    Cancel,
    CheckCircle,
    Dashboard,
    Edit,
    Event,
    Folder,
    Group,
    LocationOn,
    Logout,
    Menu,
    PersonOutline,
    Schedule,
    Settings,
    SupervisorAccount,
    TrendingUp,
    VideoCall
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import meetingService from '../../services/meetingService';
import supervisionService from '../../services/supervisionService';
import './Meetings.css';

const Meetings = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [meetingsData, setMeetingsData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all, scheduled, completed, cancelled
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showCompleteModal, setShowCompleteModal] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState(null);
    const [scheduleForm, setScheduleForm] = useState({
        group_id: '',
        meeting_date: '',
        duration_minutes: 60,
        location: '',
        agenda: ''
    });
    const [completeForm, setCompleteForm] = useState({
        discussion_points: '',
        action_items: '',
        next_meeting_date: ''
    });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchMeetingsData();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchMeetingsData = async () => {
        try {
            setIsLoading(true);
            const storedUser = JSON.parse(localStorage.getItem('user'));

            if (!storedUser || !storedUser.faculty_id) {
                console.error('No faculty_id found');
                setIsLoading(false);
                return;
            }

            // Fetch supervisor's groups
            const groupsResponse = await supervisionService.getSupervisorStudents();
            const groups = groupsResponse.success ? groupsResponse.groups : [];

            // Fetch supervisor's meetings
            const meetingsResponse = await meetingService.getSupervisorMeetings(storedUser.faculty_id);
            const meetings = meetingsResponse.success ? meetingsResponse.meetings : [];

            // Calculate stats
            const totalMeetings = meetings.length;
            const upcomingMeetings = meetings.filter(m => m.status === 'scheduled' && new Date(m.meeting_date) > new Date()).length;
            const completedMeetings = meetings.filter(m => m.status === 'completed').length;
            const cancelledMeetings = meetings.filter(m => m.status === 'cancelled').length;

            setMeetingsData({
                totalMeetings,
                upcomingMeetings,
                completedMeetings,
                cancelledMeetings,
                groups: groups.map(g => ({
                    group_id: g.supervision.group_id,
                    group_name: g.proposal?.title || `Group ${g.supervision.group_id}`
                })),
                meetings: meetings.map(m => ({
                    ...m,
                    group_name: m.project_title || `Group ${m.group_id}`,
                    students: m.students?.map(s => s.name) || []
                }))
            });

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching meetings:', error);
            setMeetingsData({
                totalMeetings: 0,
                upcomingMeetings: 0,
                completedMeetings: 0,
                cancelledMeetings: 0,
                groups: [],
                meetings: []
            });
            setIsLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const handleScheduleMeeting = async (e) => {
        e.preventDefault();
        try {
            const storedUser = JSON.parse(localStorage.getItem('user'));

            if (!scheduleForm.group_id || !scheduleForm.meeting_date || !scheduleForm.location || !scheduleForm.agenda) {
                alert('Please fill all required fields');
                return;
            }

            const meetingData = {
                group_id: parseInt(scheduleForm.group_id),
                supervisor_id: storedUser.faculty_id,
                meeting_date: scheduleForm.meeting_date,
                duration_minutes: parseInt(scheduleForm.duration_minutes),
                location: scheduleForm.location,
                agenda: scheduleForm.agenda
            };

            const response = await meetingService.scheduleMeeting(meetingData);

            if (response.success) {
                alert('Meeting scheduled successfully!');
                setShowScheduleModal(false);
                setScheduleForm({
                    group_id: '',
                    meeting_date: '',
                    duration_minutes: 60,
                    location: '',
                    agenda: ''
                });
                fetchMeetingsData();
            } else {
                alert(response.error || 'Failed to schedule meeting');
            }
        } catch (error) {
            console.error('Error scheduling meeting:', error);
            alert(error.response?.data?.error || 'Failed to schedule meeting');
        }
    };

    const handleUpdateMeeting = async (meetingId, updates) => {
        try {
            const response = await meetingService.updateMeeting(meetingId, updates);
            if (response.success) {
                alert('Meeting updated successfully!');
                fetchMeetingsData();
            } else {
                alert(response.error || 'Failed to update meeting');
            }
        } catch (error) {
            console.error('Error updating meeting:', error);
            alert(error.response?.data?.error || 'Failed to update meeting');
        }
    };

    const handleCancelMeeting = async (meetingId) => {
        if (window.confirm('Are you sure you want to cancel this meeting?')) {
            try {
                const response = await meetingService.updateMeeting(meetingId, { status: 'cancelled' });
                if (response.success) {
                    alert('Meeting cancelled successfully!');
                    fetchMeetingsData();
                } else {
                    alert(response.error || 'Failed to cancel meeting');
                }
            } catch (error) {
                console.error('Error cancelling meeting:', error);
                alert(error.response?.data?.error || 'Failed to cancel meeting');
            }
        }
    };

    const handleOpenCompleteModal = (meeting) => {
        setSelectedMeeting(meeting);
        setCompleteForm({
            discussion_points: '',
            action_items: '',
            next_meeting_date: ''
        });
        setShowCompleteModal(true);
    };

    const handleCompleteMeeting = async () => {
        try {
            if (!completeForm.discussion_points || !completeForm.action_items) {
                alert('Please fill all required fields');
                return;
            }

            if (completeForm.discussion_points.length < 50) {
                alert('Discussion points must be at least 50 characters');
                return;
            }

            if (completeForm.action_items.length < 10) {
                alert('Action items must be at least 10 characters');
                return;
            }

            const completionData = {
                discussion_points: completeForm.discussion_points,
                action_items: completeForm.action_items
            };

            if (completeForm.next_meeting_date) {
                completionData.next_meeting_date = completeForm.next_meeting_date;
            }

            const response = await meetingService.completeMeeting(selectedMeeting.meeting_id, completionData);

            if (response.success) {
                alert('Meeting marked as completed successfully!');
                setShowCompleteModal(false);
                setCompleteForm({
                    discussion_points: '',
                    action_items: '',
                    next_meeting_date: ''
                });
                fetchMeetingsData();
            } else {
                alert(response.error || 'Failed to complete meeting');
            }
        } catch (error) {
            console.error('Error completing meeting:', error);
            alert(error.response?.data?.error || 'Failed to complete meeting');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return '#10B981';
            case 'scheduled': return '#3B82F6';
            case 'cancelled': return '#EF4444';
            default: return '#64748B';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'completed': return 'Completed';
            case 'scheduled': return 'Scheduled';
            case 'cancelled': return 'Cancelled';
            default: return status;
        }
    };

    const filteredMeetings = meetingsData?.meetings.filter(meeting => {
        if (filterStatus === 'all') return true;
        return meeting.status === filterStatus;
    }) || [];

    if (isLoading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading meetings...</p>
            </div>
        );
    }

    return (
        <div className="meetings-page">
            <header className="meetings-header">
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

            <aside className={`meetings-sidebar ${isSidebarOpen ? 'open' : ''}`}>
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
                    <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
                        <Assignment /> <span>Evaluations</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/supervisor/meetings')}>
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

            <main className="meetings-main">
                <div className="page-header">
                    <div>
                        <h2>Meetings Management</h2>
                        <p>Schedule and manage supervisor-student meetings</p>
                    </div>
                    <button className="btn-schedule" onClick={() => setShowScheduleModal(true)}>
                        <Add /> Schedule Meeting
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
                            <Event />
                        </div>
                        <div className="stat-content">
                            <h3>Total Meetings</h3>
                            <p className="stat-value">{meetingsData?.totalMeetings}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
                            <Schedule />
                        </div>
                        <div className="stat-content">
                            <h3>Upcoming</h3>
                            <p className="stat-value">{meetingsData?.upcomingMeetings}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
                            <CheckCircle />
                        </div>
                        <div className="stat-content">
                            <h3>Completed</h3>
                            <p className="stat-value">{meetingsData?.completedMeetings}</p>
                        </div>
                    </motion.div>

                    <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #EF4444, #F87171)' }}>
                            <Cancel />
                        </div>
                        <div className="stat-content">
                            <h3>Cancelled</h3>
                            <p className="stat-value">{meetingsData?.cancelledMeetings}</p>
                        </div>
                    </motion.div>
                </div>

                {/* Filter Buttons */}
                <div className="filter-section">
                    <button
                        className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('all')}
                    >
                        All ({meetingsData?.meetings.length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'scheduled' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('scheduled')}
                    >
                        Scheduled ({meetingsData?.meetings.filter(m => m.status === 'scheduled').length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'completed' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('completed')}
                    >
                        Completed ({meetingsData?.meetings.filter(m => m.status === 'completed').length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'cancelled' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('cancelled')}
                    >
                        Cancelled ({meetingsData?.meetings.filter(m => m.status === 'cancelled').length})
                    </button>
                </div>

                {/* Meetings Grid */}
                <div className="meetings-grid">
                    {filteredMeetings.map((meeting, index) => (
                        <motion.div
                            key={meeting.meeting_id}
                            className="meeting-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + index * 0.1 }}
                        >
                            <div className="meeting-card-header">
                                <div className="meeting-title-section">
                                    <h3>{meeting.group_name}</h3>
                                    <span className="meeting-students">
                                        <PersonOutline /> {meeting.students.join(', ')}
                                    </span>
                                </div>
                                <span
                                    className="status-badge"
                                    style={{ background: getStatusColor(meeting.status) }}
                                >
                                    {getStatusLabel(meeting.status)}
                                </span>
                            </div>

                            <div className="meeting-info">
                                <div className="info-row">
                                    <Event />
                                    <span>{formatDateTime(meeting.meeting_date)}</span>
                                </div>
                                <div className="info-row">
                                    <AccessTime />
                                    <span>{meeting.duration_minutes} minutes</span>
                                </div>
                                <div className="info-row">
                                    {meeting.location.includes('Online') || meeting.location.includes('Zoom') ? (
                                        <VideoCall />
                                    ) : (
                                        <LocationOn />
                                    )}
                                    <span>{meeting.location}</span>
                                </div>
                            </div>

                            <div className="meeting-agenda">
                                <h4>Agenda</h4>
                                <p>{meeting.agenda}</p>
                            </div>

                            {meeting.status === 'completed' && (
                                <div className="meeting-notes">
                                    {meeting.discussion_points && (
                                        <div className="notes-section">
                                            <h4>Discussion Points</h4>
                                            <p>{meeting.discussion_points}</p>
                                        </div>
                                    )}
                                    {meeting.action_items && (
                                        <div className="notes-section">
                                            <h4>Action Items</h4>
                                            <p>{meeting.action_items}</p>
                                        </div>
                                    )}
                                    {meeting.next_meeting_date && (
                                        <div className="next-meeting">
                                            <Schedule />
                                            <span>Next Meeting: {formatDateTime(meeting.next_meeting_date)}</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="meeting-actions">
                                {meeting.status === 'scheduled' && (
                                    <>
                                        <button
                                            className="btn-complete"
                                            onClick={() => handleOpenCompleteModal(meeting)}
                                        >
                                            <CheckCircle /> Mark Complete
                                        </button>
                                        <button
                                            className="btn-edit"
                                            onClick={() => {
                                                setSelectedMeeting(meeting);
                                                setShowDetailsModal(true);
                                            }}
                                        >
                                            <Edit /> Edit
                                        </button>
                                        <button
                                            className="btn-cancel"
                                            onClick={() => handleCancelMeeting(meeting.meeting_id)}
                                        >
                                            <Cancel /> Cancel
                                        </button>
                                    </>
                                )}
                                {meeting.status === 'completed' && (
                                    <button
                                        className="btn-view"
                                        onClick={() => {
                                            setSelectedMeeting(meeting);
                                            setShowDetailsModal(true);
                                        }}
                                    >
                                        View Details
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </main>

            {/* Schedule Meeting Modal */}
            {showScheduleModal && (
                <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
                    <motion.div
                        className="modal-content"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3>Schedule New Meeting</h3>
                            <button className="modal-close" onClick={() => setShowScheduleModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleScheduleMeeting} className="schedule-form">
                            <div className="form-group">
                                <label>Select Group *</label>
                                <select
                                    value={scheduleForm.group_id}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, group_id: e.target.value })}
                                    required
                                >
                                    <option value="">Choose a group...</option>
                                    {meetingsData?.groups.map(group => (
                                        <option key={group.group_id} value={group.group_id}>
                                            {group.group_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Meeting Date & Time *</label>
                                <input
                                    type="datetime-local"
                                    value={scheduleForm.meeting_date}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, meeting_date: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Duration (minutes) *</label>
                                <input
                                    type="number"
                                    value={scheduleForm.duration_minutes}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, duration_minutes: parseInt(e.target.value) })}
                                    min="15"
                                    max="180"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Location *</label>
                                <input
                                    type="text"
                                    value={scheduleForm.location}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                                    placeholder="e.g., Room A-205 or Online - Zoom"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Agenda *</label>
                                <textarea
                                    value={scheduleForm.agenda}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, agenda: e.target.value })}
                                    placeholder="Enter meeting agenda..."
                                    rows="4"
                                    required
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn-cancel-modal" onClick={() => setShowScheduleModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-submit">
                                    <Add /> Schedule Meeting
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Meeting Details Modal */}
            {showDetailsModal && selectedMeeting && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <motion.div
                        className="modal-content details-modal"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3>Meeting Details</h3>
                            <button className="modal-close" onClick={() => setShowDetailsModal(false)}>×</button>
                        </div>
                        <div className="details-content">
                            <div className="detail-section">
                                <h4>Group Information</h4>
                                <p><strong>Group:</strong> {selectedMeeting.group_name}</p>
                                <p><strong>Students:</strong> {selectedMeeting.students.join(', ')}</p>
                            </div>

                            <div className="detail-section">
                                <h4>Meeting Information</h4>
                                <p><strong>Date & Time:</strong> {formatDateTime(selectedMeeting.meeting_date)}</p>
                                <p><strong>Duration:</strong> {selectedMeeting.duration_minutes} minutes</p>
                                <p><strong>Location:</strong> {selectedMeeting.location}</p>
                                <p><strong>Status:</strong> <span style={{ color: getStatusColor(selectedMeeting.status) }}>{getStatusLabel(selectedMeeting.status)}</span></p>
                            </div>

                            <div className="detail-section">
                                <h4>Agenda</h4>
                                <p>{selectedMeeting.agenda}</p>
                            </div>

                            {selectedMeeting.status === 'completed' && (
                                <>
                                    {selectedMeeting.discussion_points && (
                                        <div className="detail-section">
                                            <h4>Discussion Points</h4>
                                            <p>{selectedMeeting.discussion_points}</p>
                                        </div>
                                    )}

                                    {selectedMeeting.action_items && (
                                        <div className="detail-section">
                                            <h4>Action Items</h4>
                                            <p>{selectedMeeting.action_items}</p>
                                        </div>
                                    )}

                                    {selectedMeeting.next_meeting_date && (
                                        <div className="detail-section">
                                            <h4>Next Meeting</h4>
                                            <p>{formatDateTime(selectedMeeting.next_meeting_date)}</p>
                                        </div>
                                    )}
                                </>
                            )}

                            <div className="detail-section">
                                <h4>Metadata</h4>
                                <p><strong>Created:</strong> {formatDateTime(selectedMeeting.created_at)}</p>
                                {selectedMeeting.updated_at && (
                                    <p><strong>Last Updated:</strong> {formatDateTime(selectedMeeting.updated_at)}</p>
                                )}
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="btn-close" onClick={() => setShowDetailsModal(false)}>
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Complete Meeting Modal */}
            {showCompleteModal && selectedMeeting && (
                <div className="modal-overlay" onClick={() => setShowCompleteModal(false)}>
                    <motion.div
                        className="modal-content complete-modal"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h3>Complete Meeting</h3>
                            <button className="modal-close" onClick={() => setShowCompleteModal(false)}>×</button>
                        </div>
                        <div className="complete-form">
                            <div className="meeting-summary">
                                <h4>{selectedMeeting.group_name}</h4>
                                <p>{formatDateTime(selectedMeeting.meeting_date)} • {selectedMeeting.location}</p>
                            </div>

                            <div className="form-group">
                                <label>Discussion Points * (minimum 50 characters)</label>
                                <textarea
                                    value={completeForm.discussion_points}
                                    onChange={(e) => setCompleteForm({ ...completeForm, discussion_points: e.target.value })}
                                    placeholder="Summarize what was discussed in the meeting..."
                                    rows="6"
                                    required
                                />
                                <span className="char-count">
                                    {completeForm.discussion_points.length} / 50 characters
                                </span>
                            </div>

                            <div className="form-group">
                                <label>Action Items * (minimum 10 characters)</label>
                                <textarea
                                    value={completeForm.action_items}
                                    onChange={(e) => setCompleteForm({ ...completeForm, action_items: e.target.value })}
                                    placeholder="List action items and tasks for students..."
                                    rows="4"
                                    required
                                />
                                <span className="char-count">
                                    {completeForm.action_items.length} / 10 characters
                                </span>
                            </div>

                            <div className="form-group">
                                <label>Next Meeting Date (optional)</label>
                                <input
                                    type="datetime-local"
                                    value={completeForm.next_meeting_date}
                                    onChange={(e) => setCompleteForm({ ...completeForm, next_meeting_date: e.target.value })}
                                />
                                <small>If you want to schedule the next meeting immediately</small>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-cancel-modal"
                                    onClick={() => setShowCompleteModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    className="btn-submit"
                                    onClick={handleCompleteMeeting}
                                >
                                    <CheckCircle /> Save & Complete
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Meetings;
