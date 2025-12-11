import {
    AccessTime,
    ArrowBack,
    Assignment,
    BarChart,
    CloudDownload,
    Dashboard,
    Description,
    Error,
    Event,
    Folder,
    Logout,
    Menu,
    PersonOutline,
    Settings,
    SupervisorAccount
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import documentService from '../../services/documentService';
import './DocumentViewer.css';

const DocumentViewer = () => {
    const navigate = useNavigate();
    const { documentId } = useParams();
    const [user, setUser] = useState(null);
    const [document, setDocument] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [documentUrl, setDocumentUrl] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [showAccountDropdown, setShowAccountDropdown] = useState(false);
    const [currentTime, setCurrentTime] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        if (documentId) {
            fetchDocumentInfo();
            generateDocumentUrl();
        }

        const updateTime = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 60000);

        return () => clearInterval(interval);
    }, [documentId]);

    const fetchDocumentInfo = async () => {
        try {
            const response = await documentService.getDocumentInfo(documentId);
            if (response.success) {
                setDocument(response.document);
            } else {
                setError('Document not found');
            }
        } catch (error) {
            console.error('Error fetching document info:', error);
            setError('Failed to load document information');
        } finally {
            setIsLoading(false);
        }
    };

    const generateDocumentUrl = () => {
        const token = localStorage.getItem('token');
        const url = `http://localhost:5000/api/documents/${documentId}/view?token=${token}`;
        setDocumentUrl(url);
    };

    const handleDownload = async () => {
        if (!document) return;

        try {
            await documentService.downloadDocument(
                documentId,
                document.file_name || `document_${documentId}.pdf`
            );
        } catch (error) {
            console.error('Error downloading document:', error);
            alert('Failed to download document');
        }
    };

    const handleGoBack = () => {
        window.close(); // Close the tab since it was opened in new tab
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (isLoading) {
        return (
            <div className="document-viewer">
                <div className="viewer-loading">
                    <div className="spinner"></div>
                    <p>Loading document...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="document-viewer">
                <div className="viewer-error">
                    <Error style={{ fontSize: 64, color: '#EF4444' }} />
                    <h2>Document Not Available</h2>
                    <p>{error}</p>
                    <button className="btn-back" onClick={handleGoBack}>
                        <ArrowBack /> Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="document-viewer">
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
                        <img src={universityLogo} alt="Bahria University" className="header-logo" />
                        <span className="university-name">Bahria University</span>
                    </div>
                </div>

                <div className="header-center">
                    <h1>Document Viewer</h1>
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

            {/* Sidebar */}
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
                    <button className="nav-item" onClick={() => navigate('/coordinator/allocation')}>
                        <SupervisorAccount /> <span>Allocation</span>
                    </button>
                    <button className="nav-item" onClick={() => navigate('/coordinator/grades')}>
                        <BarChart /> <span>Grades</span>
                    </button>
                    <button className="nav-item active" onClick={() => navigate('/coordinator/documents')}>
                        <Folder /> <span>Documents</span>
                    </button>
                </nav>
            </aside>

            {isSidebarOpen && (
                <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
            )}

            {/* Main Content */}
            <main className="dashboard-main">
                <div className="document-header">
                    <div className="document-info">
                        <motion.button
                            className="btn-back"
                            onClick={handleGoBack}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <ArrowBack /> Close Tab
                        </motion.button>
                        <div className="document-details">
                            <h2>{document?.file_name || 'Document'}</h2>
                            <p>Group {document?.group_id} • {document?.document_type}</p>
                        </div>
                    </div>
                    <motion.button
                        className="btn-download"
                        onClick={handleDownload}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <CloudDownload /> Download
                    </motion.button>
                </div>

                <div className="document-container">
                    {documentUrl ? (
                        <iframe
                            src={documentUrl}
                            className="document-frame"
                            title="Document Viewer"
                            onError={() => setError('Failed to load document preview')}
                        />
                    ) : (
                        <div className="document-placeholder">
                            <Description style={{ fontSize: 64, color: '#CBD5E1' }} />
                            <h3>Document Preview</h3>
                            <p>Unable to preview this document type</p>
                            <button className="btn-download-alt" onClick={handleDownload}>
                                <CloudDownload /> Download to View
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DocumentViewer;