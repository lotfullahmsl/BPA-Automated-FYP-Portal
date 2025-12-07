import {
  AccessTime,
  Add,
  BarChart,
  Book,
  Dashboard,
  Delete,
  Description,
  Edit,
  Event,
  FilterList,
  GetApp,
  Logout,
  Menu,
  Notifications,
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
import './Logbook.css';

const LogbookPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock logbook entries - will be replaced with API call
  const [entries] = useState([
    {
      meeting_id: 1,
      group_id: 1,
      supervisor_id: 1,
      meeting_date: '2024-12-05T10:00:00',
      duration_minutes: 60,
      location: 'Room 301, CS Department',
      agenda: 'Project progress review and milestone discussion',
      status: 'completed',
      discussion_points: 'Reviewed implementation progress. Discussed database schema design. Addressed authentication concerns.',
      action_items: '1. Complete user authentication module\n2. Design database schema\n3. Prepare presentation slides',
      next_meeting_date: '2024-12-12T10:00:00',
      supervisor_name: 'Dr. Amna Khan',
      created_by: 1,
      created_at: '2024-12-05T10:00:00',
      updated_at: '2024-12-05T11:00:00',
      verified: true,
      supervisor_feedback: 'Good progress. Keep up the momentum.'
    },
    {
      meeting_id: 2,
      group_id: 1,
      supervisor_id: 1,
      meeting_date: '2024-11-28T14:00:00',
      duration_minutes: 45,
      location: 'Online - Zoom',
      agenda: 'Requirements gathering and system design',
      status: 'completed',
      discussion_points: 'Finalized system requirements. Discussed technology stack. Reviewed project timeline.',
      action_items: '1. Document all requirements\n2. Create system architecture diagram\n3. Setup development environment',
      next_meeting_date: '2024-12-05T10:00:00',
      supervisor_name: 'Dr. Amna Khan',
      created_by: 1,
      created_at: '2024-11-28T14:00:00',
      updated_at: '2024-11-28T14:45:00',
      verified: true,
      supervisor_feedback: 'Excellent requirements documentation.'
    },
    {
      meeting_id: 3,
      group_id: 1,
      supervisor_id: 1,
      meeting_date: '2024-11-21T10:00:00',
      duration_minutes: 30,
      location: 'Room 301, CS Department',
      agenda: 'Initial project kickoff meeting',
      status: 'completed',
      discussion_points: 'Introduced project scope. Discussed objectives and deliverables. Set expectations.',
      action_items: '1. Research similar systems\n2. Prepare initial requirements document\n3. Schedule next meeting',
      next_meeting_date: '2024-11-28T14:00:00',
      supervisor_name: 'Dr. Amna Khan',
      created_by: 1,
      created_at: '2024-11-21T10:00:00',
      updated_at: '2024-11-21T10:30:00',
      verified: false,
      supervisor_feedback: null
    }
  ]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const filteredEntries = entries.filter(entry => {
    const matchesFilter = filterStatus === 'all' ||
      (filterStatus === 'verified' && entry.verified) ||
      (filterStatus === 'pending' && !entry.verified);
    const matchesSearch = entry.agenda.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.discussion_points.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalMeetings = entries.length;
  const verifiedMeetings = entries.filter(e => e.verified).length;
  const pendingMeetings = entries.filter(e => !e.verified).length;
  const totalHours = entries.reduce((sum, e) => sum + (e.duration_minutes || 0), 0) / 60;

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
              <h3>Total Meetings</h3>
              <div className="stat-value">{totalMeetings}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: '#10B981' }}>
              <Verified />
            </div>
            <div className="stat-content">
              <h3>Verified</h3>
              <div className="stat-value">{verifiedMeetings}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: '#F59E0B' }}>
              <Warning />
            </div>
            <div className="stat-content">
              <h3>Pending</h3>
              <div className="stat-value">{pendingMeetings}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: '#8B5CF6' }}>
              <AccessTime />
            </div>
            <div className="stat-content">
              <h3>Total Hours</h3>
              <div className="stat-value">{totalHours.toFixed(1)}</div>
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
              key={entry.meeting_id}
              className="logbook-entry"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="entry-header">
                <div className="entry-date">
                  <Event className="date-icon" />
                  <div>
                    <h3>{new Date(entry.meeting_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h3>
                    <span>{new Date(entry.meeting_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <div className="entry-status">
                  {entry.verified ? (
                    <span className="status-badge verified">
                      <Verified /> Verified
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
                    <span>{entry.duration_minutes} minutes</span>
                  </div>
                  <div className="meta-item">
                    <PersonOutline />
                    <span>{entry.supervisor_name}</span>
                  </div>
                  <div className="meta-item">
                    <Description />
                    <span>{entry.location}</span>
                  </div>
                </div>

                <div className="entry-section">
                  <h4>Agenda</h4>
                  <p>{entry.agenda}</p>
                </div>

                <div className="entry-section">
                  <h4>Discussion Points</h4>
                  <p>{entry.discussion_points}</p>
                </div>

                <div className="entry-section">
                  <h4>Action Items</h4>
                  <p style={{ whiteSpace: 'pre-line' }}>{entry.action_items}</p>
                </div>

                {entry.next_meeting_date && (
                  <div className="entry-section">
                    <h4>Next Meeting</h4>
                    <p>{new Date(entry.next_meeting_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(entry.next_meeting_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                )}

                {entry.supervisor_feedback && (
                  <div className="entry-section supervisor-feedback">
                    <h4>Supervisor Feedback</h4>
                    <p>{entry.supervisor_feedback}</p>
                  </div>
                )}
              </div>

              {!entry.verified && (
                <div className="entry-actions">
                  <button className="btn-edit" onClick={() => alert('Edit entry')}>
                    <Edit /> Edit
                  </button>
                  <button className="btn-delete" onClick={() => alert('Delete entry')}>
                    <Delete /> Delete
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
        onClick={() => alert('Add new meeting entry')}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Add />
      </motion.button>
    </div>
  );
};

export default LogbookPage;
