import {
  AccessTime,
  Add,
  BarChart,
  Book,
  Dashboard,
  Description,
  Edit,
  Event,
  FilterList,
  GetApp,
  Logout,
  Menu,
  PersonOutline,
  Search,
  Settings,
  Timeline as TimelineIcon,
  Verified,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import logbookService from '../../services/logbookService';
import meetingService from '../../services/meetingService';
import './Logbook.css';

const LogbookPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [entries, setEntries] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    entry_date: new Date().toISOString().split('T')[0],
    meeting_id: '',
    discussion_summary: '',
    tasks_completed: '',
    next_steps: '',
    hours_worked: 1
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    fetchLogbookData();

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchLogbookData = async () => {
    try {
      setIsLoading(true);
      const storedUser = JSON.parse(localStorage.getItem('user'));

      if (!storedUser || !storedUser.group_id) {
        console.error('Student not in a group');
        setIsLoading(false);
        return;
      }

      const groupId = storedUser.group_id;

      // Fetch logbook entries
      const entriesResponse = await logbookService.getGroupEntries(groupId);
      setEntries(entriesResponse.success ? entriesResponse.entries : []);

      // Fetch completed meetings for dropdown
      const meetingsResponse = await meetingService.getGroupMeetings(groupId);
      const completedMeetings = meetingsResponse.success ?
        meetingsResponse.meetings.filter(m => m.status === 'completed') : [];
      setMeetings(completedMeetings);

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching logbook data:', error);
      setEntries([]);
      setMeetings([]);
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    try {
      if (!addForm.discussion_summary || !addForm.tasks_completed || !addForm.next_steps) {
        alert('Please fill all required fields');
        return;
      }

      if (addForm.discussion_summary.length < 50) {
        alert('Discussion summary must be at least 50 characters');
        return;
      }

      if (addForm.tasks_completed.length < 20) {
        alert('Tasks completed must be at least 20 characters');
        return;
      }

      if (addForm.next_steps.length < 20) {
        alert('Next steps must be at least 20 characters');
        return;
      }

      const response = await logbookService.createEntry(addForm);

      if (response.success) {
        alert('Logbook entry created successfully!');
        setShowAddModal(false);
        setAddForm({
          entry_date: new Date().toISOString().split('T')[0],
          meeting_id: '',
          discussion_summary: '',
          tasks_completed: '',
          next_steps: '',
          hours_worked: 1
        });
        fetchLogbookData();
      } else {
        alert(response.error || 'Failed to create logbook entry');
      }
    } catch (error) {
      console.error('Error creating logbook entry:', error);
      alert(error.response?.data?.error || 'Failed to create logbook entry');
    }
  };

  const filteredEntries = entries.filter(entry => {
    const matchesFilter = filterStatus === 'all' ||
      (filterStatus === 'verified' && entry.status === 'verified') ||
      (filterStatus === 'pending' && entry.status === 'pending');
    const matchesSearch = entry.discussion_summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.tasks_completed.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalEntries = entries.length;
  const verifiedEntries = entries.filter(e => e.status === 'verified').length;
  const pendingEntries = entries.filter(e => e.status === 'pending').length;
  const totalHours = entries.reduce((sum, e) => sum + (e.hours_worked || 0), 0);

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading logbook...</p>
      </div>
    );
  }

  return (
    <div className="proposal-status-page">
      {/* Header - Same as Dashboard */}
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
              title="Account Menu"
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

      {/* Sidebar - Same as Dashboard */}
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
          <button className="nav-item" onClick={() => navigate('/student/proposal/submit')}>
            <Description /> <span>Submit Proposal</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/proposal/status')}>
            <TimelineIcon /> <span>Proposal Status</span>
          </button>
          <button className="nav-item active" onClick={() => navigate('/student/logbook')}>
            <Book /> <span>Logbook</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/defense')}>
            <Event /> <span>Defense</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/documents')}>
            <Description /> <span>Documents</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/progress')}>
            <BarChart /> <span>Progress</span>
          </button>
        </nav>
      </aside>

      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="status-main">
        <div className="status-header">
          <h2>Meeting Logbook</h2>
          <p>Track all supervisor meetings and progress discussions</p>
        </div>

        {/* Stats Cards */}
        <div className="logbook-stats">
          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="stat-icon" style={{ background: '#3B82F6' }}>
              <Book />
            </div>
            <div className="stat-content">
              <h3>Total Entries</h3>
              <div className="stat-value">{totalEntries}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: '#10B981' }}>
              <Verified />
            </div>
            <div className="stat-content">
              <h3>Verified</h3>
              <div className="stat-value">{verifiedEntries}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: '#F59E0B' }}>
              <Warning />
            </div>
            <div className="stat-content">
              <h3>Pending</h3>
              <div className="stat-value">{pendingEntries}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: '#8B5CF6' }}>
              <AccessTime />
            </div>
            <div className="stat-content">
              <h3>Total Hours</h3>
              <div className="stat-value">{totalHours}</div>
            </div>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="logbook-controls">
          <div className="search-bar">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search meetings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-buttons">
            <button
              className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
              onClick={() => setFilterStatus('all')}
            >
              <FilterList /> All
            </button>
            <button
              className={`filter-btn ${filterStatus === 'verified' ? 'active' : ''}`}
              onClick={() => setFilterStatus('verified')}
            >
              <Verified /> Verified
            </button>
            <button
              className={`filter-btn ${filterStatus === 'pending' ? 'active' : ''}`}
              onClick={() => setFilterStatus('pending')}
            >
              <Warning /> Pending
            </button>
          </div>

          <button className="btn-export" onClick={() => alert('Export to PDF')}>
            <GetApp /> Export PDF
          </button>
        </div>

        {/* Entries Timeline */}
        <div className="logbook-timeline">
          {filteredEntries.map((entry, index) => (
            <motion.div
              key={entry.entry_id}
              className="logbook-entry"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="entry-header">
                <div className="entry-date">
                  <Event className="date-icon" />
                  <div>
                    <h3>{new Date(entry.entry_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                    {entry.meeting_date && (
                      <span>Meeting: {new Date(entry.meeting_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    )}
                  </div>
                </div>
                <div className="entry-status">
                  {entry.status === 'verified' ? (
                    <span className="status-badge verified">
                      <Verified /> Verified
                    </span>
                  ) : entry.status === 'revision_requested' ? (
                    <span className="status-badge pending">
                      <Warning /> Revision Requested
                    </span>
                  ) : entry.status === 'rejected' ? (
                    <span className="status-badge pending">
                      <Warning /> Rejected
                    </span>
                  ) : (
                    <span className="status-badge pending">
                      <Warning /> Pending
                    </span>
                  )}
                </div>
              </div>

              <div className="entry-body">
                <div className="entry-meta">
                  <div className="meta-item">
                    <AccessTime />
                    <span>{entry.hours_worked} hours worked</span>
                  </div>
                  {entry.meeting_location && (
                    <div className="meta-item">
                      <Description />
                      <span>{entry.meeting_location}</span>
                    </div>
                  )}
                </div>

                <div className="entry-section">
                  <h4>Discussion Summary</h4>
                  <p>{entry.discussion_summary}</p>
                </div>

                <div className="entry-section">
                  <h4>Tasks Completed</h4>
                  <p style={{ whiteSpace: 'pre-line' }}>{entry.tasks_completed}</p>
                </div>

                <div className="entry-section">
                  <h4>Next Steps</h4>
                  <p style={{ whiteSpace: 'pre-line' }}>{entry.next_steps}</p>
                </div>

                {entry.supervisor_feedback && (
                  <div className="entry-section supervisor-feedback">
                    <h4>Supervisor Feedback</h4>
                    <p>{entry.supervisor_feedback}</p>
                    {entry.rating && (
                      <p>Rating: {'⭐'.repeat(entry.rating)}</p>
                    )}
                  </div>
                )}
              </div>

              {(entry.status === 'pending' || entry.status === 'revision_requested') && (
                <div className="entry-actions">
                  <button className="btn-edit" onClick={() => alert('Edit entry - Coming soon')}>
                    <Edit /> Edit
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {filteredEntries.length === 0 && (
          <div className="no-entries">
            <Book style={{ fontSize: 64, color: '#CBD5E1' }} />
            <h3>No meetings found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        )}
      </main>

      {/* Floating Add Button */}
      <motion.button
        className="fab-add"
        onClick={() => setShowAddModal(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Add />
      </motion.button>

      {/* Add Entry Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <motion.div
            className="modal-content"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Add Logbook Entry</h3>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddEntry} className="schedule-form">
              <div className="form-group">
                <label>Entry Date *</label>
                <input
                  type="date"
                  value={addForm.entry_date}
                  onChange={(e) => setAddForm({ ...addForm, entry_date: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label>Related Meeting (Optional)</label>
                <select
                  value={addForm.meeting_id}
                  onChange={(e) => setAddForm({ ...addForm, meeting_id: e.target.value })}
                >
                  <option value="">No meeting selected</option>
                  {meetings.map(meeting => (
                    <option key={meeting.meeting_id} value={meeting.meeting_id}>
                      {new Date(meeting.meeting_date).toLocaleDateString()} - {meeting.location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Discussion Summary * (minimum 50 characters)</label>
                <textarea
                  value={addForm.discussion_summary}
                  onChange={(e) => setAddForm({ ...addForm, discussion_summary: e.target.value })}
                  placeholder="Summarize what was discussed..."
                  rows="4"
                  required
                />
                <small>{addForm.discussion_summary.length} / 50 characters</small>
              </div>

              <div className="form-group">
                <label>Tasks Completed * (minimum 20 characters)</label>
                <textarea
                  value={addForm.tasks_completed}
                  onChange={(e) => setAddForm({ ...addForm, tasks_completed: e.target.value })}
                  placeholder="List tasks you completed..."
                  rows="3"
                  required
                />
                <small>{addForm.tasks_completed.length} / 20 characters</small>
              </div>

              <div className="form-group">
                <label>Next Steps * (minimum 20 characters)</label>
                <textarea
                  value={addForm.next_steps}
                  onChange={(e) => setAddForm({ ...addForm, next_steps: e.target.value })}
                  placeholder="What are your next steps..."
                  rows="3"
                  required
                />
                <small>{addForm.next_steps.length} / 20 characters</small>
              </div>

              <div className="form-group">
                <label>Hours Worked * (1-40 hours)</label>
                <input
                  type="number"
                  value={addForm.hours_worked}
                  onChange={(e) => setAddForm({ ...addForm, hours_worked: parseInt(e.target.value) })}
                  min="1"
                  max="40"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-cancel-modal" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  <Add /> Add Entry
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default LogbookPage;
