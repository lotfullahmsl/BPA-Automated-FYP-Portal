import { CheckCircle, Close, Group, PersonAdd, Send, Warning } from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './PartnerMatching.css';

const PartnerMatching = () => {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState('group'); // 'group' or 'supervisor'
    const [activeTab, setActiveTab] = useState('send');
    const [eligibleStudents, setEligibleStudents] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const [receivedRequests, setReceivedRequests] = useState([]);
    const [availableSupervisors, setAvailableSupervisors] = useState([]);
    const [supervisorRequest, setSupervisorRequest] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [sendingRequestTo, setSendingRequestTo] = useState(null);
    const [isRedirecting, setIsRedirecting] = useState(false);

    useEffect(() => {
        checkGroupAndSupervisorStatus();

        // Set up interval for refreshing
        const interval = setInterval(() => {
            setIsRefreshing(true);
            if (currentStep === 'group') {
                fetchReceivedRequests().finally(() => setIsRefreshing(false));
            } else {
                checkSupervisorRequestStatus().finally(() => setIsRefreshing(false));
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [currentStep]); // Re-run when step changes

    const checkGroupAndSupervisorStatus = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/group/status', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                if (data.can_access_dashboard) {
                    // Has both group and supervisor - redirect to dashboard
                    setIsRedirecting(true);
                    window.location.href = '/student/dashboard';
                } else if (data.has_group && !data.has_supervisor) {
                    // Has group but no supervisor - show supervisor selection
                    setCurrentStep('supervisor');
                    await fetchSupervisorData();
                } else {
                    // No group - show partner matching
                    setCurrentStep('group');
                    await fetchGroupData();
                }
            }
        } catch (err) {
            console.error('Error checking status:', err);
            setError('Failed to check your status. Please refresh.');
        }
        setIsLoading(false);
    };

    const fetchGroupData = async () => {
        if (isRedirecting) return;
        await Promise.all([
            fetchEligibleStudents(),
            fetchSentRequests(),
            fetchReceivedRequests()
        ]);
    };

    const fetchSupervisorData = async () => {
        if (isRedirecting) return;
        await Promise.all([
            fetchAvailableSupervisors(),
            checkSupervisorRequestStatus()
        ]);
    };

    const fetchEligibleStudents = async () => {
        if (isRedirecting) return; // Don't fetch if redirecting
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/eligible', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setEligibleStudents(data.students);
            } else if (data.message === 'You already have a group') {
                // Student now has a group, force immediate redirect
                setIsRedirecting(true);
                window.location.href = '/student/dashboard';
            } else {
                setError(data.message || 'Failed to load eligible students');
            }
        } catch (err) {
            if (!isRedirecting) {
                console.error('Error fetching eligible students:', err);
                setError('Failed to load eligible students. Please refresh.');
            }
        }
    };

    const fetchSentRequests = async () => {
        if (isRedirecting) return; // Don't fetch if redirecting
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/sent', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setSentRequests(data.requests);
            }
        } catch (err) {
            if (!isRedirecting) {
                console.error('Error fetching sent requests:', err);
            }
        }
    };

    const fetchReceivedRequests = async () => {
        if (isRedirecting) return; // Don't fetch if redirecting
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/received', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setReceivedRequests(data.requests);
            }
        } catch (err) {
            if (!isRedirecting) {
                console.error('Error fetching received requests:', err);
            }
        }
    };

    const sendRequest = async (receiverId) => {
        try {
            setError('');
            setSendingRequestTo(receiverId);
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/request', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ receiver_id: receiverId, message: '' })
            });
            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Partner request sent successfully!');
                setTimeout(() => setSuccessMessage(''), 3000);
                await fetchData();
            } else {
                setError(data.message || 'Failed to send request');
            }
        } catch (err) {
            setError('Error sending request. Please try again.');
        } finally {
            setSendingRequestTo(null);
        }
    };

    const acceptRequest = async (requestId) => {
        try {
            setError('');
            setIsLoading(true);
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/partners/accept/${requestId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                // Update user immediately
                const user = JSON.parse(localStorage.getItem('user'));
                user.group_id = data.group.group_id;
                localStorage.setItem('user', JSON.stringify(user));

                setSuccessMessage('🎉 Group formed! Now select a supervisor...');

                // Move to supervisor selection step
                setTimeout(async () => {
                    setCurrentStep('supervisor');
                    setIsLoading(false);
                    await fetchSupervisorData();
                }, 1500);
            } else {
                setIsLoading(false);
                setError(data.message || 'Failed to accept request');
            }
        } catch (err) {
            setIsLoading(false);
            setError('Error accepting request. Please try again.');
        }
    };

    const rejectRequest = async (requestId) => {
        try {
            setError('');
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/partners/reject/${requestId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Request rejected');
                setTimeout(() => setSuccessMessage(''), 3000);
                await fetchReceivedRequests();
            } else {
                setError(data.message || 'Failed to reject request');
            }
        } catch (err) {
            setError('Error rejecting request. Please try again.');
        }
    };

    const cancelRequest = async (requestId) => {
        try {
            setError('');
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/partners/cancel/${requestId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Request cancelled');
                setTimeout(() => setSuccessMessage(''), 3000);
                await fetchGroupData();
            } else {
                setError(data.message || 'Failed to cancel request');
            }
        } catch (err) {
            setError('Error cancelling request. Please try again.');
        }
    };

    // ============================================
    // SUPERVISOR SELECTION FUNCTIONS
    // ============================================

    const fetchAvailableSupervisors = async () => {
        if (isRedirecting) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/supervisors/available', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setAvailableSupervisors(data.supervisors);
            } else {
                setError(data.message || 'Failed to load supervisors');
            }
        } catch (err) {
            if (!isRedirecting) {
                console.error('Error fetching supervisors:', err);
                setError('Failed to load supervisors. Please refresh.');
            }
        }
    };

    const checkSupervisorRequestStatus = async () => {
        if (isRedirecting) return;
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/supervisor/requests/my-request', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success && data.has_request) {
                setSupervisorRequest(data.request);

                // If request was accepted, redirect to dashboard
                if (data.request.status === 'accepted') {
                    setIsRedirecting(true);
                    setSuccessMessage('🎉 Supervisor accepted! Redirecting to dashboard...');
                    setTimeout(() => {
                        window.location.href = '/student/dashboard';
                    }, 1500);
                }
            } else {
                setSupervisorRequest(null);
            }
        } catch (err) {
            if (!isRedirecting) {
                console.error('Error checking supervisor request:', err);
            }
        }
    };

    const sendSupervisorRequest = async (supervisorId) => {
        try {
            setError('');
            setSendingRequestTo(supervisorId);
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/partners/supervisor/request', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    supervisor_id: supervisorId,
                    message: 'We would like you to supervise our FYP project.'
                })
            });
            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Supervisor request sent! Waiting for approval...');
                setTimeout(() => setSuccessMessage(''), 3000);
                await fetchSupervisorData();
            } else {
                setError(data.message || 'Failed to send request');
            }
        } catch (err) {
            setError('Error sending request. Please try again.');
        } finally {
            setSendingRequestTo(null);
        }
    };

    const cancelSupervisorRequest = async (requestId) => {
        try {
            setError('');
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/partners/supervisor/requests/cancel/${requestId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setSuccessMessage('Supervisor request cancelled');
                setTimeout(() => setSuccessMessage(''), 3000);
                await fetchSupervisorData();
            } else {
                setError(data.message || 'Failed to cancel request');
            }
        } catch (err) {
            setError('Error cancelling request. Please try again.');
        }
    };

    if (isLoading) {
        return (
            <div className="partner-matching-loading">
                <div className="loading-content">
                    <div className="spinner-large"></div>
                    <h3>Loading Partner Matching System...</h3>
                    <p>Finding eligible students from your semester and program</p>
                </div>
            </div>
        );
    }

    return (
        <div className="partner-matching-overlay">
            <motion.div
                className="partner-matching-dialog"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
            >
                <div className="dialog-header">
                    <div className="header-content">
                        <Group className="header-icon" />
                        <div className="header-text">
                            {currentStep === 'group' ? (
                                <>
                                    <h2>Find Your Project Partner</h2>
                                    <p>Form a group to start your Final Year Project journey</p>
                                    <div className="dialog-instruction">
                                        <Warning className="icon" />
                                        <span>
                                            <strong>Step 1 of 2:</strong> You must have a partner (minimum 2 students) to access the FYP system.
                                            Send requests to students from your <strong>same semester and program</strong>.
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <h2>Select Your Supervisor</h2>
                                    <p>Choose a faculty member to guide your project</p>
                                    <div className="dialog-instruction">
                                        <Warning className="icon" />
                                        <span>
                                            <strong>Step 2 of 2:</strong> Send a request to a supervisor. You can access the dashboard only after the supervisor accepts your request.
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            className="alert alert-error"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <span>{error}</span>
                            <button onClick={() => setError('')}><Close /></button>
                        </motion.div>
                    )}

                    {successMessage && (
                        <motion.div
                            className="alert alert-success"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <CheckCircle style={{ fontSize: 20 }} />
                            <span>{successMessage}</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {currentStep === 'group' && (
                    <div className="dialog-tabs">
                        <button
                            className={`tab-btn ${activeTab === 'send' ? 'active' : ''}`}
                            onClick={() => setActiveTab('send')}
                        >
                            <PersonAdd />
                            <span>Find Partners</span>
                            <span className="tab-badge">{eligibleStudents.length}</span>
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'received' ? 'active' : ''}`}
                            onClick={() => setActiveTab('received')}
                        >
                            <Send />
                            <span>Requests</span>
                            {receivedRequests.length > 0 && (
                                <span className="tab-badge notification">{receivedRequests.length}</span>
                            )}
                        </button>
                    </div>
                )}

                <div className="dialog-body">
                    {isRefreshing && (
                        <div className="refreshing-indicator">
                            <div className="spinner-small"></div>
                            <span>{currentStep === 'group' ? 'Checking for new requests...' : 'Checking supervisor response...'}</span>
                        </div>
                    )}

                    {currentStep === 'supervisor' && (
                        <motion.div
                            className="tab-content"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            {supervisorRequest && supervisorRequest.status === 'pending' ? (
                                <div className="waiting-approval">
                                    <div className="waiting-icon">⏳</div>
                                    <h3>Waiting for Supervisor Approval</h3>
                                    <p>Your request has been sent to:</p>
                                    <div className="supervisor-card pending">
                                        <div className="supervisor-avatar">
                                            {supervisorRequest.supervisor.name.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div className="supervisor-info">
                                            <h4>{supervisorRequest.supervisor.name}</h4>
                                            <p>{supervisorRequest.supervisor.designation}</p>
                                            <p className="supervisor-dept">{supervisorRequest.supervisor.department}</p>
                                            <div className="supervisor-expertise">
                                                {supervisorRequest.supervisor.expertise_areas.map((area, idx) => (
                                                    <span key={idx} className="expertise-tag">{area}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <p className="waiting-message">
                                        The supervisor will review your request. You'll be notified once they respond.
                                        You can access the dashboard after approval.
                                    </p>
                                    <button
                                        className="btn-cancel-supervisor"
                                        onClick={() => cancelSupervisorRequest(supervisorRequest.request_id)}
                                    >
                                        Cancel Request
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="content-header">
                                        <h3>Available Supervisors</h3>
                                        <p>Select a supervisor based on their expertise and availability</p>
                                    </div>

                                    {availableSupervisors.length === 0 ? (
                                        <div className="empty-state">
                                            <Group className="empty-icon" />
                                            <p>No supervisors available</p>
                                            <small>All supervisors are currently at maximum capacity</small>
                                        </div>
                                    ) : (
                                        <div className="supervisors-grid">
                                            {availableSupervisors.map((supervisor) => (
                                                <motion.div
                                                    key={supervisor.faculty_id}
                                                    className="supervisor-card"
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    whileHover={{ scale: 1.02 }}
                                                    transition={{ duration: 0.2 }}
                                                >
                                                    <div className="supervisor-avatar">
                                                        {supervisor.name.split(' ').map(n => n[0]).join('')}
                                                    </div>
                                                    <div className="supervisor-info">
                                                        <h4>{supervisor.name}</h4>
                                                        <p className="supervisor-designation">{supervisor.designation}</p>
                                                        <p className="supervisor-dept">{supervisor.department}</p>
                                                        <div className="supervisor-meta">
                                                            <span className="meta-item">Load: {supervisor.current_load}/{supervisor.max_load}</span>
                                                            <span className="meta-item available-slots">{supervisor.available_slots} slots</span>
                                                        </div>
                                                        <div className="supervisor-expertise">
                                                            {supervisor.expertise_areas.map((area, idx) => (
                                                                <span key={idx} className="expertise-tag">{area.trim()}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <button
                                                        className="btn-send-request"
                                                        onClick={() => sendSupervisorRequest(supervisor.faculty_id)}
                                                        disabled={sendingRequestTo === supervisor.faculty_id}
                                                    >
                                                        {sendingRequestTo === supervisor.faculty_id ? (
                                                            <>
                                                                <div className="spinner-small"></div>
                                                                Sending...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Send /> Send Request
                                                            </>
                                                        )}
                                                    </button>
                                                </motion.div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </motion.div>
                    )}

                    {currentStep === 'group' && activeTab === 'send' && (
                        <motion.div
                            className="tab-content"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="content-header">
                                <h3>Available Students</h3>
                                <p>Students from your semester ({JSON.parse(localStorage.getItem('user') || '{}').semester || 'N/A'}) and program</p>
                            </div>

                            {eligibleStudents.length === 0 ? (
                                <div className="empty-state">
                                    <Group className="empty-icon" />
                                    <p>No eligible students available</p>
                                    <small>All students in your semester and program already have groups or have pending requests with you</small>
                                </div>
                            ) : (
                                <div className="students-grid">
                                    {eligibleStudents.map((student) => (
                                        <motion.div
                                            key={student.student_id}
                                            className="student-card"
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            whileHover={{ scale: 1.02 }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <div className="student-avatar">
                                                {student.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                            </div>
                                            <div className="student-info">
                                                <h4>{student.name}</h4>
                                                <p className="student-reg">{student.registration_number}</p>
                                                <p className="student-program">{student.program}</p>
                                                <div className="student-meta">
                                                    <span className="meta-item">Semester {student.semester}</span>
                                                    {student.cgpa && (
                                                        <span className="meta-item student-cgpa">CGPA: {student.cgpa}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                className="btn-send-request"
                                                onClick={() => sendRequest(student.student_id)}
                                                disabled={sendingRequestTo === student.student_id}
                                            >
                                                {sendingRequestTo === student.student_id ? (
                                                    <>
                                                        <div className="spinner-small"></div>
                                                        Sending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Send /> Send Request
                                                    </>
                                                )}
                                            </button>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {sentRequests.length > 0 && (
                                <div className="sent-requests-section">
                                    <h4>Your Sent Requests ({sentRequests.length})</h4>
                                    <div className="requests-list">
                                        {sentRequests.map((req) => (
                                            <motion.div
                                                key={req.request_id}
                                                className="request-item"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                            >
                                                <div className="request-info">
                                                    <div className="request-avatar">
                                                        {req.receiver.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                                    </div>
                                                    <div>
                                                        <h5>{req.receiver.name}</h5>
                                                        <p>{req.receiver.registration_number}</p>
                                                    </div>
                                                </div>
                                                <div className="request-status">
                                                    <span className={`status-badge ${req.status}`}>
                                                        {req.status}
                                                    </span>
                                                    {req.status === 'pending' && (
                                                        <button
                                                            className="btn-cancel"
                                                            onClick={() => cancelRequest(req.request_id)}
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {currentStep === 'group' && activeTab === 'received' && (
                        <motion.div
                            className="tab-content"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="content-header">
                                <h3>Received Requests</h3>
                                <p>Students who want to partner with you</p>
                            </div>

                            {receivedRequests.length === 0 ? (
                                <div className="empty-state">
                                    <Send className="empty-icon" />
                                    <p>No pending requests</p>
                                    <small>When students send you partner requests, they will appear here</small>
                                </div>
                            ) : (
                                <div className="requests-grid">
                                    {receivedRequests.map((req) => (
                                        <motion.div
                                            key={req.request_id}
                                            className="request-card"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.3 }}
                                        >
                                            <div className="request-avatar-large">
                                                {req.sender.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                            </div>
                                            <div className="request-details">
                                                <h4>{req.sender.name}</h4>
                                                <p className="request-reg">{req.sender.registration_number}</p>
                                                <p className="request-program">{req.sender.program}</p>
                                                <p className="request-semester">Semester {req.sender.semester}</p>
                                                {req.message && (
                                                    <p className="request-message">"{req.message}"</p>
                                                )}
                                                <p className="request-time">
                                                    Sent {new Date(req.sent_at).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                            <div className="request-actions">
                                                <button
                                                    className="btn-accept"
                                                    onClick={() => acceptRequest(req.request_id)}
                                                >
                                                    <CheckCircle /> Accept
                                                </button>
                                                <button
                                                    className="btn-reject"
                                                    onClick={() => rejectRequest(req.request_id)}
                                                >
                                                    <Close /> Reject
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default PartnerMatching;
