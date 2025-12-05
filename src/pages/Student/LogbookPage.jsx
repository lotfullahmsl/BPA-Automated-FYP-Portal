/**
 * Logbook Page
 * Route: /student/logbook
 * Purpose: Maintain supervisor meeting records
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Add, Edit, Delete, Search, FilterList, CalendarToday, AccessTime, Schedule, CheckCircle,
  Pending, Description, AttachFile, Save, PictureAsPdf, Close, ExpandMore, ExpandLess,
  Person, Dashboard as DashboardIcon, Description as DescriptionIcon, Book as LogbookIcon,
  Logout, PersonOutline, Settings, Menu
} from '@mui/icons-material';
import SignatureCanvas from 'react-signature-canvas';
import universityLogo from '../../assets/university-logo.png';
import './Logbook.css';

const LogbookPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: 'MUHAMMAD HAMZA', id: '01-131232-057', email: '01-131232-057@student.bahria.edu.pk' });
  const [entries, setEntries] = useState([
    {
      id: 1,
      date: '2025-12-01',
      time: '14:00',
      duration: 60,
      agenda: 'Project Proposal Review',
      summary: 'Discussed the initial proposal structure, feedback on objectives, and next steps for methodology.',
      actionItems: ['Revise objectives section', 'Update literature review', 'Schedule next meeting'],
      status: 'Verified',
      feedback: 'Good progress, focus on references.',
      attachments: ['meeting_notes.pdf'],
      signature: 'data:image/png;base64,...' // Mock signature
    },
    {
      id: 2,
      date: '2025-11-25',
      time: '10:30',
      duration: 45,
      agenda: 'Initial Kickoff',
      summary: 'Introduction to project scope and team roles.',
      actionItems: ['Prepare initial timeline', 'Gather requirements'],
      status: 'Pending',
      feedback: '',
      attachments: [],
      signature: ''
    }
  ]);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    durationHours: 0,
    durationMinutes: 0,
    agenda: '',
    summary: '',
    actionItems: [''],
    attachments: [],
    signature: ''
  });
  const [sigPad, setSigPad] = useState(null);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [expandedSummary, setExpandedSummary] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAccountDropdown && !event.target.closest('.welcome-section')) {
        setShowAccountDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAccountDropdown]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const filteredEntries = entries.filter(entry => {
    const matchesFilter = filter === 'All' || entry.status === filter;
    const matchesSearch = searchTerm === '' || 
      entry.agenda.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.summary.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const stats = {
    total: entries.length,
    verified: entries.filter(e => e.status === 'Verified').length,
    pending: entries.filter(e => e.status === 'Pending').length
  };

  const handleAddEntry = () => {
    setEditingEntry(null);
    setFormData({
      date: '',
      time: '',
      durationHours: 0,
      durationMinutes: 0,
      agenda: '',
      summary: '',
      actionItems: [''],
      attachments: [],
      signature: ''
    });
    setSigPad(null);
    setShowModal(true);
  };

  const handleEditEntry = (entry) => {
    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      time: entry.time,
      durationHours: Math.floor(entry.duration / 60),
      durationMinutes: entry.duration % 60,
      agenda: entry.agenda,
      summary: entry.summary,
      actionItems: entry.actionItems,
      attachments: entry.attachments,
      signature: entry.signature
    });
    setShowModal(true);
  };

  const handleDeleteEntry = (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      setEntries(entries.filter(e => e.id !== id));
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addActionItem = () => {
    setFormData(prev => ({ ...prev, actionItems: [...prev.actionItems, ''] }));
  };

  const removeActionItem = (index) => {
    setFormData(prev => ({
      ...prev,
      actionItems: prev.actionItems.filter((_, i) => i !== index)
    }));
  };

  const handleActionItemChange = (index, value) => {
    const updated = [...formData.actionItems];
    updated[index] = value;
    setFormData(prev => ({ ...prev, actionItems: updated }));
  };

  const clearSignature = () => {
    if (sigPad) {
      sigPad.clear();
      setFormData(prev => ({ ...prev, signature: '' }));
    }
  };

  const validateForm = () => {
    const today = new Date().toISOString().split('T')[0];
    const errors = {};
    if (formData.date > today) errors.date = 'Meeting date cannot be in the future';
    const duration = formData.durationHours * 60 + formData.durationMinutes;
    if (duration < 15 || duration > 180) errors.duration = 'Duration must be between 15-180 minutes';
    if (formData.summary.trim().length < 50) errors.summary = 'Discussion summary must be at least 50 characters';
    if (!formData.signature) errors.signature = 'Signature is required';
    return errors;
  };

  const handleSubmitEntry = () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      alert(Object.values(errors).join('\n'));
      return;
    }
    const duration = formData.durationHours * 60 + formData.durationMinutes;
    const signature = sigPad ? sigPad.toDataURL() : formData.signature;
    const newEntry = {
      id: editingEntry ? editingEntry.id : Date.now(),
      date: formData.date,
      time: formData.time,
      duration,
      agenda: formData.agenda,
      summary: formData.summary,
      actionItems: formData.actionItems.filter(item => item.trim()),
      status: editingEntry ? editingEntry.status : 'Pending',
      feedback: editingEntry ? editingEntry.feedback : '',
      attachments: formData.attachments,
      signature
    };
    if (editingEntry) {
      setEntries(entries.map(e => e.id === editingEntry.id ? newEntry : e));
    } else {
      setEntries([newEntry, ...entries]);
    }
    setShowModal(false);
  };

  const handleExportPDF = () => {
    // Mock export - in real app, use jsPDF or similar
    alert('Exporting to PDF...');
  };

  const handleToggleSummary = (id) => {
    setExpandedSummary(expandedSummary === id ? null : id);
  };

  const goToDashboard = () => navigate('/student/dashboard');
  const handleProposalStatus = () => navigate('/student/proposal/status');
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('rememberMe');
    navigate('/login');
  };

  const handleAccountClick = () => setShowAccountDropdown(!showAccountDropdown);

  const dropdownVariants = {
    hidden: { opacity: 0, scale: 0.95, y: -10 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } }
  };

  return (
    <div className="logbook-page">
      {/* Header */}
      <header className="logbook-header widget-card">
        <div className="header-branding">
          <div className="branding-text">
            <h1>Supervisor Meeting Logbook</h1>
            <p className="subtitle">Maintain detailed records of your meetings with supervisor for FYP tracking.</p>
          </div>
        </div>
        <div className="header-right">
          <button className="sidebar-toggle" onClick={toggleSidebar}>
            <Menu />
          </button>
          <div className="welcome-section" onClick={handleAccountClick}>
            <Person className="header-icon" />
          </div>
          <AnimatePresence>
            {showAccountDropdown && (
              <motion.div className="account-dropdown" variants={dropdownVariants} initial="hidden" animate="visible" exit="hidden">
                <div className="user-info">
                  <h3>{user.name}</h3>
                  <p className="user-id">{user.id}</p>
                  <p className="user-email">{user.email}</p>
                </div>
                <div className="dropdown-section">
                  <motion.button className="dropdown-item-btn" onClick={() => { alert('Profile settings'); setShowAccountDropdown(false); }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <PersonOutline className="item-icon" /> Profile
                  </motion.button>
                  <motion.button className="dropdown-item-btn" onClick={() => { alert('Change password'); setShowAccountDropdown(false); }} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Settings className="item-icon" /> Change Password
                  </motion.button>
                  <motion.button className="dropdown-item-btn logout-item" onClick={handleLogout} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Logout className="item-icon" /> Sign Out
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Dashboard Wrapper */}
      <div className="dashboard-wrapper">
        <aside className={`sidebar ${isSidebarOpen ? 'open' : 'collapsed'}`}>
          <div className="sidebar-brand">
            <img src={universityLogo} alt="Bahria University Logo" className="university-logo" />
            <h2>Bahria University</h2>
          </div>
          <nav className="sidebar-nav">
            <ul>
              <li>
                <button onClick={goToDashboard}>
                  <DashboardIcon className="nav-icon" />
                  <span className="nav-text">Dashboard</span>
                </button>
              </li>
              <li>
                <button onClick={handleProposalStatus}>
                  <DescriptionIcon className="nav-icon" />
                  <span className="nav-text">Proposal Status</span>
                </button>
              </li>
              <li className="active">
                <button>
                  <LogbookIcon className="nav-icon" />
                  <span className="nav-text">Logbook</span>
                </button>
              </li>
              <li className="logout-item">
                <button onClick={handleLogout}>
                  <Logout className="nav-icon" />
                  <span className="nav-text">Logout</span>
                </button>
              </li>
            </ul>
          </nav>
        </aside>
        <main className="dashboard-main">
          {/* Statistics Card */}
          <div className="stats-card widget-card">
            <div className="card-header">
              <Schedule className="card-icon" />
              <h3>Meeting Statistics</h3>
            </div>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-number">{stats.total}</span>
                <span className="stat-label">Total Meetings</span>
              </div>
              <div className="stat-item">
                <span className="stat-number verified">{stats.verified}</span>
                <span className="stat-label">Verified</span>
              </div>
              <div className="stat-item">
                <span className="stat-number pending">{stats.pending}</span>
                <span className="stat-label">Pending</span>
              </div>
            </div>
            <button className="export-btn" onClick={handleExportPDF}>
              <PictureAsPdf /> Export to PDF
            </button>
          </div>

          {/* Controls */}
          <div className="controls-section widget-card">
            <div className="control-group">
              <div className="search-group">
                <Search className="search-icon" />
                <input
                  type="text"
                  placeholder="Search entries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="filter-group">
                <FilterList />
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="All">All</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="timeline-section widget-card">
            <div className="card-header">
              <Schedule className="card-icon" />
              <h3>Meeting Entries</h3>
            </div>
            <div className="timeline">
              {filteredEntries.length > 0 ? (
                filteredEntries.map(entry => (
                  <motion.div
                    key={entry.id}
                    className="timeline-item"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="timeline-date">
                      <CalendarToday fontSize="small" />
                      <span>{new Date(entry.date).toLocaleDateString()} at {entry.time}</span>
                    </div>
                    <div className={`entry-card ${entry.status.toLowerCase()}`}>
                      <div className="entry-header">
                        <h4>{entry.agenda}</h4>
                        <div className="duration-badge">
                          <AccessTime fontSize="small" />
                          <span>{entry.duration} min</span>
                        </div>
                        <div className={`status-badge ${entry.status.toLowerCase()}`}>
                          {entry.status === 'Verified' ? <CheckCircle /> : <Pending />}
                          <span>{entry.status}</span>
                        </div>
                        {entry.status === 'Verified' && (
                          <div className="feedback">
                            <p><strong>Feedback:</strong> {entry.feedback}</p>
                          </div>
                        )}
                      </div>
                      <div className="entry-body">
                        <button
                          className="toggle-summary"
                          onClick={() => handleToggleSummary(entry.id)}
                        >
                          {expandedSummary === entry.id ? <ExpandLess /> : <ExpandMore />}
                          Discussion Summary
                        </button>
                        <AnimatePresence>
                          {expandedSummary === entry.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="summary-content"
                            >
                              <p>{entry.summary}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <div className="action-items">
                          <h5>Action Items:</h5>
                          <ul>
                            {entry.actionItems.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        {entry.attachments.length > 0 && (
                          <div className="attachments">
                            <AttachFile fontSize="small" />
                            <span>{entry.attachments.join(', ')}</span>
                          </div>
                        )}
                      </div>
                      {entry.status === 'Pending' && (
                        <div className="entry-actions">
                          <button className="edit-btn" onClick={() => handleEditEntry(entry)}>
                            <Edit /> Edit
                          </button>
                          <button className="delete-btn" onClick={() => handleDeleteEntry(entry.id)}>
                            <Delete /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              ) : (
                <p className="no-entries">No entries found. Add your first meeting record.</p>
              )}
            </div>
          </div>

          {/* FAB */}
          <motion.button
            className="fab"
            onClick={handleAddEntry}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Add />
          </motion.button>
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <motion.div
              className="modal-content widget-card"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>{editingEntry ? 'Edit Entry' : 'Add New Entry'}</h3>
                <Close onClick={() => setShowModal(false)} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Meeting Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label>Meeting Time</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => handleInputChange('time', e.target.value)}
                  />
                </div>
                <div className="form-group duration-group">
                  <label>Duration</label>
                  <div className="duration-inputs">
                    <input
                      type="number"
                      min="0"
                      max="3"
                      value={formData.durationHours}
                      onChange={(e) => handleInputChange('durationHours', parseInt(e.target.value) || 0)}
                      placeholder="Hours"
                    />
                    <span>:</span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={formData.durationMinutes}
                      onChange={(e) => handleInputChange('durationMinutes', parseInt(e.target.value) || 0)}
                      placeholder="Minutes"
                    />
                  </div>
                </div>
                <div className="form-group full-width">
                  <label>Agenda</label>
                  <textarea
                    value={formData.agenda}
                    onChange={(e) => handleInputChange('agenda', e.target.value)}
                    placeholder="Brief agenda for the meeting..."
                  />
                </div>
                <div className="form-group full-width">
                  <label>Discussion Summary *</label>
                  <textarea
                    value={formData.summary}
                    onChange={(e) => handleInputChange('summary', e.target.value)}
                    placeholder="Detailed summary of discussions..."
                    rows={4}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Action Items</label>
                  {formData.actionItems.map((item, index) => (
                    <div key={index} className="action-item-row">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => handleActionItemChange(index, e.target.value)}
                        placeholder={`Action item ${index + 1}`}
                      />
                      <button type="button" onClick={() => removeActionItem(index)}>Remove</button>
                    </div>
                  ))}
                  <button type="button" onClick={addActionItem}>Add Action Item</button>
                </div>
                <div className="form-group full-width">
                  <label>Attachments (Optional)</label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => handleInputChange('attachments', Array.from(e.target.files).map(f => f.name))}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Digital Signature *</label>
                  <SignatureCanvas
                    ref={ref => setSigPad(ref)}
                    canvasProps={{ className: 'signature-pad' }}
                    onEnd={() => {
                      if (sigPad) {
                        setFormData(prev => ({ ...prev, signature: sigPad.toDataURL() }));
                      }
                    }}
                  />
                  <button type="button" onClick={clearSignature}>Clear Signature</button>
                </div>
              </div>
              <div className="modal-actions">
                <button className="nav-btn prev" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="nav-btn submit" onClick={handleSubmitEntry}>Submit</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LogbookPage;