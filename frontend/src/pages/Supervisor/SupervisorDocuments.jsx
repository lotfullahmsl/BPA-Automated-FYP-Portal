import {
    AccessTime,
    CloudDownload,
    Dashboard,
    Description,
    Event,
    Folder,
    InsertDriveFile,
    Logout,
    Menu,
    PersonOutline,
    PictureAsPdf,
    Search,
    Settings,
    TrendingUp,
    Visibility,
    Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotificationBell from '../../components/NotificationBell';
import documentService from '../../services/documentService';
import './SupervisorDocuments.css';

const SupervisorDocuments = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [documents, setDocuments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        fetchDocuments();

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, []);

    const fetchDocuments = async () => {
        try {
            setIsLoading(true);
            const response = await documentService.getSupervisorDocuments();

            if (response.success) {
                setDocuments(response.documents);
            } else {
                setDocuments([]);
            }

            setIsLoading(false);
        } catch (error) {
            console.error('Error fetching documents:', error);
            setDocuments([]);
            setIsLoading(false);
        }
    };

    const handleDownloadDocument = async (documentId, fileName) => {
        try {
            await documentService.downloadDocument(documentId, fileName);
        } catch (error) {
            console.error('Error downloading document:', error);
            alert('Failed to download document');
        }
    };

    const handleDownloadVersion = async (versionId, versionNumber, fileName) => {
        try {
            const versionFileName = `v${versionNumber}_${fileName}`;
            await documentService.downloadDocumentVersion(versionId, versionFileName);
        } catch (error) {
            console.error('Error downloading version:', error);
            alert('Failed to download version');
        }
    };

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
        <div className="supervisor-documents-page">
            {/* Header */}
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

            {/* Sidebar */}
            <aside className={`dashboard-sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-profile">
                    <div className="profile-avatar">
                        <PersonOutline />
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
                        <PersonOutline /> <span>My Students</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/meetings')}>
                        <Event /> <span>Meetings</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/logbook-review')}>
                        <Description /> <span>Logbook Review</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/supervisor/progress')}>
                        <TrendingUp /> <span>Progress Review</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/supervisor/documents')}>
                        <Folder /> <span>Documents</span>
                    </button>
                </nav>
            </aside>

            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
            )}

            {/* Main Content */}
            <main className="status-main">
                <div className="status-header">
                    <h2>Student Documents</h2>
                    <p>View and download documents from your supervised groups</p>
                </div>

                {isLoading && (
                    <div className="loading-spinner">
                        <div className="spinner"></div>
                        <p>Loading documents...</p>
                    </div>
                )}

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
                                <p className="document-group">Group ID: {doc.group_id}</p>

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
                                    <h5>Version History ({doc.versions ? doc.versions.length + 1 : 1})</h5>
                                    <div className="versions-list">
                                        {/* Current Version */}
                                        <div className="version-item current-version">
                                            <div className="version-header">
                                                <span className="version-number">v{doc.version} (Current)</span>
                                                <span className="version-date">{new Date(doc.upload_date).toLocaleDateString()}</span>
                                                <button
                                                    className="btn-download-version"
                                                    onClick={() => handleDownloadDocument(doc.document_id, doc.file_name)}
                                                    title="Download current version"
                                                >
                                                    <CloudDownload style={{ fontSize: 16 }} />
                                                </button>
                                            </div>
                                            <p className="version-description">Latest version</p>
                                        </div>

                                        {/* Previous Versions */}
                                        {doc.versions && doc.versions.length > 0 ? (
                                            doc.versions.slice().reverse().map((version) => (
                                                <div key={version.version_id} className="version-item">
                                                    <div className="version-header">
                                                        <span className="version-number">v{version.version_number}</span>
                                                        <span className="version-date">{new Date(version.uploaded_at).toLocaleDateString()}</span>
                                                        <button
                                                            className="btn-download-version"
                                                            onClick={() => handleDownloadVersion(version.version_id, version.version_number, doc.file_name)}
                                                            title="Download this version"
                                                        >
                                                            <CloudDownload style={{ fontSize: 16 }} />
                                                        </button>
                                                    </div>
                                                    {version.changes_description && (
                                                        <p className="version-description">{version.changes_description}</p>
                                                    )}
                                                </div>
                                            ))
                                        ) : null}
                                    </div>
                                </div>
                            </div>

                            <div className="document-actions">
                                <button className="btn-action" onClick={() => handleDownloadDocument(doc.document_id, doc.file_name)}>
                                    <CloudDownload /> Download
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {filteredDocuments.length === 0 && !isLoading && (
                    <div className="no-documents">
                        <Folder style={{ fontSize: 64, color: '#CBD5E1' }} />
                        <h3>No documents found</h3>
                        <p>Your supervised groups haven't uploaded any documents yet</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default SupervisorDocuments;
