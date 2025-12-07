import {
  AccessTime,
  Add,
  BarChart,
  Book,
  CloudDownload,
  Dashboard,
  Delete,
  Description,
  Event,
  Folder,
  InsertDriveFile,
  Logout,
  Menu,
  Notifications,
  PersonOutline,
  PictureAsPdf,
  Search,
  Settings,
  Timeline as TimelineIcon,
  Upload,
  Visibility,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './DocumentsPage.css';

const DocumentsPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Mock documents data - will be replaced with API call
  // All fields from Document, DocumentVersion, and PlagiarismReport models
  const [documents] = useState([
    {
      document_id: 1,
      uploaded_by: 1,
      group_id: 1,
      document_type: 'proposal',
      file_name: 'proposal_1_1701432000.pdf',
      file_path: '/uploads/documents/1/proposal_1_1701432000.pdf',
      file_size: 2457600, // 2.4 MB in bytes
      file_checksum: 'a1b2c3d4e5f6g7h8i9j0',
      version: 1,
      upload_date: '2024-12-01T10:00:00',
      uploader_name: 'Ahmed Khan',
      plagiarism_report: {
        report_id: 1,
        document_id: 1,
        turnitin_id: 'TII-2024-001',
        similarity_score: 8.5,
        report_url: 'https://turnitin.com/report/001',
        status: 'completed',
        checked_at: '2024-12-01T10:05:00',
        completed_at: '2024-12-01T10:15:00'
      }
    },
    {
      document_id: 2,
      uploaded_by: 1,
      group_id: 1,
      document_type: 'srs',
      file_name: 'srs_1_1702036800.pdf',
      file_path: '/uploads/documents/1/srs_1_1702036800.pdf',
      file_size: 3145728, // 3 MB in bytes
      file_checksum: 'b2c3d4e5f6g7h8i9j0k1',
      version: 2,
      upload_date: '2024-12-08T14:30:00',
      uploader_name: 'Sara Ali',
      plagiarism_report: {
        report_id: 2,
        document_id: 2,
        turnitin_id: 'TII-2024-002',
        similarity_score: 12.3,
        report_url: 'https://turnitin.com/report/002',
        status: 'completed',
        checked_at: '2024-12-08T14:35:00',
        completed_at: '2024-12-08T14:45:00'
      },
      versions: [
        {
          version_id: 1,
          document_id: 2,
          version_number: 1,
          file_path: '/uploads/documents/1/srs_1_1701950400.pdf',
          uploaded_at: '2024-12-07T14:00:00',
          changes_description: 'Initial SRS document'
        },
        {
          version_id: 2,
          document_id: 2,
          version_number: 2,
          file_path: '/uploads/documents/1/srs_1_1702036800.pdf',
          uploaded_at: '2024-12-08T14:30:00',
          changes_description: 'Updated requirements section based on supervisor feedback'
        }
      ]
    },
    {
      document_id: 3,
      uploaded_by: 1,
      group_id: 1,
      document_type: 'presentation',
      file_name: 'presentation_1_1702641600.pdf',
      file_path: '/uploads/documents/1/presentation_1_1702641600.pdf',
      file_size: 1048576, // 1 MB in bytes
      file_checksum: 'c3d4e5f6g7h8i9j0k1l2',
      version: 1,
      upload_date: '2024-12-15T09:00:00',
      uploader_name: 'Hassan Raza',
      plagiarism_report: null
    },
    {
      document_id: 4,
      uploaded_by: 1,
      group_id: 1,
      document_type: 'thesis',
      file_name: 'thesis_1_1703246400.pdf',
      file_path: '/uploads/documents/1/thesis_1_1703246400.pdf',
      file_size: 5242880, // 5 MB in bytes
      file_checksum: 'd4e5f6g7h8i9j0k1l2m3',
      version: 1,
      upload_date: '2024-12-22T16:00:00',
      uploader_name: 'Ahmed Khan',
      plagiarism_report: {
        report_id: 3,
        document_id: 4,
        turnitin_id: null,
        similarity_score: null,
        report_url: null,
        status: 'processing',
        checked_at: '2024-12-22T16:05:00',
        completed_at: null
      }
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

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const getDocumentTypeLabel = (type) => {
    const labels = {
      proposal: 'Proposal',
      srs: 'SRS Document',
      thesis: 'Thesis',
      presentation: 'Presentation',
      other: 'Other'
    };
    return labels[type] || type;
  };

  const getDocumentTypeColor = (type) => {
    const colors = {
      proposal: '#3B82F6',
      srs: '#10B981',
      thesis: '#8B5CF6',
      presentation: '#F59E0B',
      other: '#6B7280'
    };
    return colors[type] || '#6B7280';
  };

  const getPlagiarismColor = (score) => {
    if (score === null || score === undefined) return '#6B7280';
    if (score < 15) return '#10B981';
    if (score < 25) return '#F59E0B';
    return '#EF4444';
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesFilter = filterType === 'all' || doc.document_type === filterType;
    const matchesSearch = doc.file_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getDocumentTypeLabel(doc.document_type).toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalSize = documents.reduce((sum, doc) => sum + doc.file_size, 0);
  const documentsWithPlagiarism = documents.filter(d => d.plagiarism_report?.status === 'completed').length;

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
          <button className="nav-item" onClick={() => navigate('/student/logbook')}>
            <Book /> <span>Logbook</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/defense')}>
            <Event /> <span>Defense</span>
          </button>
          <button className="nav-item active" onClick={() => navigate('/student/documents')}>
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
          <h2>Document Management</h2>
          <p>Upload and manage all your project documents</p>
        </div>

        {/* Stats Cards */}
        <div className="documents-stats">
          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="stat-icon" style={{ background: '#3B82F6' }}>
              <Folder />
            </div>
            <div className="stat-content">
              <h3>Total Documents</h3>
              <div className="stat-value">{documents.length}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: '#10B981' }}>
              <InsertDriveFile />
            </div>
            <div className="stat-content">
              <h3>Total Size</h3>
              <div className="stat-value">{formatFileSize(totalSize)}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: '#8B5CF6' }}>
              <PictureAsPdf />
            </div>
            <div className="stat-content">
              <h3>Checked</h3>
              <div className="stat-value">{documentsWithPlagiarism}</div>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: '#F59E0B' }}>
              <Upload />
            </div>
            <div className="stat-content">
              <h3>Latest Version</h3>
              <div className="stat-value">v{Math.max(...documents.map(d => d.version))}</div>
            </div>
          </motion.div>
        </div>

        {/* Controls */}
        <div className="documents-controls">
          <div className="search-bar">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-buttons">
            <button
              className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filterType === 'proposal' ? 'active' : ''}`}
              onClick={() => setFilterType('proposal')}
            >
              Proposal
            </button>
            <button
              className={`filter-btn ${filterType === 'srs' ? 'active' : ''}`}
              onClick={() => setFilterType('srs')}
            >
              SRS
            </button>
            <button
              className={`filter-btn ${filterType === 'thesis' ? 'active' : ''}`}
              onClick={() => setFilterType('thesis')}
            >
              Thesis
            </button>
            <button
              className={`filter-btn ${filterType === 'presentation' ? 'active' : ''}`}
              onClick={() => setFilterType('presentation')}
            >
              Presentation
            </button>
          </div>

          <button className="btn-upload" onClick={() => setShowUploadModal(true)}>
            <Add /> Upload Document
          </button>
        </div>

        {/* Documents Grid */}
        <div className="documents-grid">
          {filteredDocuments.map((doc, index) => (
            <motion.div
              key={doc.document_id}
              className="document-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="document-header">
                <div className="document-icon" style={{ background: getDocumentTypeColor(doc.document_type) }}>
                  <PictureAsPdf />
                </div>
                <div className="document-type-badge" style={{ background: getDocumentTypeColor(doc.document_type) }}>
                  {getDocumentTypeLabel(doc.document_type)}
                </div>
              </div>

              <div className="document-body">
                <h4 className="document-title">{getDocumentTypeLabel(doc.document_type)}</h4>
                <p className="document-filename">{doc.file_name}</p>

                <div className="document-meta">
                  <div className="meta-row">
                    <span className="meta-label">Size:</span>
                    <span className="meta-value">{formatFileSize(doc.file_size)}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Version:</span>
                    <span className="meta-value">v{doc.version}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">Uploaded:</span>
                    <span className="meta-value">{new Date(doc.upload_date).toLocaleDateString()}</span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-label">By:</span>
                    <span className="meta-value">{doc.uploader_name}</span>
                  </div>
                </div>

                {doc.plagiarism_report && (
                  <div className="plagiarism-section">
                    <h5>Plagiarism Check</h5>
                    {doc.plagiarism_report.status === 'completed' ? (
                      <div className="plagiarism-result">
                        <div
                          className="plagiarism-score"
                          style={{ color: getPlagiarismColor(doc.plagiarism_report.similarity_score) }}
                        >
                          {doc.plagiarism_report.similarity_score}%
                        </div>
                        <span className="plagiarism-label">Similarity</span>
                        {doc.plagiarism_report.report_url && (
                          <button className="btn-view-report" onClick={() => window.open(doc.plagiarism_report.report_url, '_blank')}>
                            <Visibility /> View Report
                          </button>
                        )}
                      </div>
                    ) : doc.plagiarism_report.status === 'processing' ? (
                      <div className="plagiarism-processing">
                        <Warning style={{ color: '#F59E0B' }} />
                        <span>Processing...</span>
                      </div>
                    ) : (
                      <div className="plagiarism-failed">
                        <Warning style={{ color: '#EF4444' }} />
                        <span>Check Failed</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="versions-section">
                  <h5>Version History ({doc.versions ? doc.versions.length : 1})</h5>
                  <div className="versions-list">
                    {doc.versions && doc.versions.length > 0 ? (
                      doc.versions.slice(-3).reverse().map((version) => (
                        <div key={version.version_id} className="version-item">
                          <div className="version-header">
                            <span className="version-number">v{version.version_number}</span>
                            <span className="version-date">{new Date(version.uploaded_at).toLocaleDateString()}</span>
                          </div>
                          {version.changes_description && (
                            <p className="version-description">{version.changes_description}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="version-item">
                        <div className="version-header">
                          <span className="version-number">v{doc.version}</span>
                          <span className="version-date">{new Date(doc.upload_date).toLocaleDateString()}</span>
                        </div>
                        <p className="version-description">Initial version</p>
                      </div>
                    )}
                  </div>
                  {doc.versions && doc.versions.length > 3 && (
                    <button className="btn-view-all-versions" onClick={() => alert('View all versions')}>
                      View All {doc.versions.length} Versions
                    </button>
                  )}
                </div>
              </div>

              <div className="document-actions">
                <button className="btn-action" onClick={() => alert('Download document')}>
                  <CloudDownload /> Download
                </button>
                <button className="btn-action danger" onClick={() => alert('Delete document')}>
                  <Delete /> Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredDocuments.length === 0 && (
          <div className="no-documents">
            <Folder style={{ fontSize: 64, color: '#CBD5E1' }} />
            <h3>No documents found</h3>
            <p>Upload your first document to get started</p>
          </div>
        )}
      </main>

      {/* Floating Upload Button */}
      <motion.button
        className="fab-add"
        onClick={() => setShowUploadModal(true)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Add />
      </motion.button>
    </div>
  );
};

export default DocumentsPage;
