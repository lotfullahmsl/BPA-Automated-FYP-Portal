import {
  AccessTime,
  Assignment,
  BarChart,
  Book,
  CheckCircle,
  Dashboard,
  Description,
  Email,
  Event,
  Folder,
  Group,
  Logout,
  Menu,
  Notifications,
  PersonOutline,
  RateReview,
  Schedule,
  Settings,
  SupervisorAccount,
  TrendingUp,
  Warning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import NotificationBell from '../../components/NotificationBell';
import './SupervisorStudents.css';

const SupervisorStudents = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [studentsData, setStudentsData] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [processingRequest, setProcessingRequest] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [meetingForm, setMeetingForm] = useState({
    meeting_date: '',
    meeting_time: '',
    duration_minutes: 60,
    location: '',
    agenda: ''
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    fetchStudentsData();
    fetchPendingRequests();

    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  const fetchStudentsData = async () => {
    try {
      setTimeout(() => {
        setStudentsData({
          totalGroups: 5,
          totalStudents: 15,
          activeProjects: 5,
          completedMilestones: 35,
          groups: [
            {
              supervision_id: 1,
              group_id: 1,
              assigned_date: '2025-10-15T10:00:00',
              status: 'active',
              proposal: {
                proposal_id: 1,
                title: 'AI-Powered Disease Diagnosis System',
                domain: 'Artificial Intelligence',
                status: 'approved'
              },
              students: [
                {
                  student_id: 1,
                  name: 'Ahmed Khan',
                  email: '01-131-192-036@student.bahria.edu.pk',
                  registration: '01-131-192-036',
                  program: 'BS Software Engineering',
                  semester: 8,
                  cgpa: 3.45
                },
                {
                  student_id: 2,
                  name: 'Sara Ali',
                  email: '01-131-192-037@student.bahria.edu.pk',
                  registration: '01-131-192-037',
                  program: 'BS Software Engineering',
                  semester: 8,
                  cgpa: 3.67
                },
                {
                  student_id: 3,
                  name: 'Hassan Raza',
                  email: '01-131-192-038@student.bahria.edu.pk',
                  registration: '01-131-192-038',
                  program: 'BS Software Engineering',
                  semester: 8,
                  cgpa: 3.52
                }
              ],
              progress: {
                total_milestones: 10,
                completed_milestones: 7,
                progress_percentage: 70,
                overdue_milestones: 0
              },
              meetings: {
                total: 12,
                last_meeting: '2025-12-01T10:00:00',
                next_meeting: '2025-12-15T10:00:00',
                pending_logbook: 1
              },
              reports: {
                total: 8,
                average_rating: 4.2,
                total_hours: 245.5
              },
              health_status: 'good'
            },
            {
              supervision_id: 2,
              group_id: 2,
              assigned_date: '2025-10-20T10:00:00',
              status: 'active',
              proposal: {
                proposal_id: 2,
                title: 'Smart Traffic Management System',
                domain: 'Internet of Things',
                status: 'approved'
              },
              students: [
                {
                  student_id: 4,
                  name: 'Ali Hassan',
                  email: '01-131-192-040@student.bahria.edu.pk',
                  registration: '01-131-192-040',
                  program: 'BS Computer Science',
                  semester: 8,
                  cgpa: 3.78
                },
                {
                  student_id: 5,
                  name: 'Fatima Khan',
                  email: '01-131-192-041@student.bahria.edu.pk',
                  registration: '01-131-192-041',
                  program: 'BS Computer Science',
                  semester: 8,
                  cgpa: 3.89
                }
              ],
              progress: {
                total_milestones: 10,
                completed_milestones: 8,
                progress_percentage: 80,
                overdue_milestones: 0
              },
              meetings: {
                total: 14,
                last_meeting: '2025-12-05T14:00:00',
                next_meeting: '2025-12-18T14:00:00',
                pending_logbook: 0
              },
              reports: {
                total: 10,
                average_rating: 4.8,
                total_hours: 312.0
              },
              health_status: 'excellent'
            },
            {
              supervision_id: 3,
              group_id: 3,
              assigned_date: '2025-10-18T10:00:00',
              status: 'active',
              proposal: {
                proposal_id: 3,
                title: 'E-Learning Platform with Adaptive Learning',
                domain: 'Web Development',
                status: 'approved'
              },
              students: [
                {
                  student_id: 6,
                  name: 'Usman Ahmed',
                  email: '01-131-192-045@student.bahria.edu.pk',
                  registration: '01-131-192-045',
                  program: 'BS Information Technology',
                  semester: 8,
                  cgpa: 3.25
                },
                {
                  student_id: 7,
                  name: 'Ayesha Malik',
                  email: '01-131-192-046@student.bahria.edu.pk',
                  registration: '01-131-192-046',
                  program: 'BS Information Technology',
                  semester: 8,
                  cgpa: 3.34
                },
                {
                  student_id: 8,
                  name: 'Bilal Khan',
                  email: '01-131-192-047@student.bahria.edu.pk',
                  registration: '01-131-192-047',
                  program: 'BS Information Technology',
                  semester: 8,
                  cgpa: 3.12
                }
              ],
              progress: {
                total_milestones: 10,
                completed_milestones: 6,
                progress_percentage: 60,
                overdue_milestones: 2
              },
              meetings: {
                total: 9,
                last_meeting: '2025-11-28T11:00:00',
                next_meeting: '2025-12-12T11:00:00',
                pending_logbook: 2
              },
              reports: {
                total: 6,
                average_rating: 3.5,
                total_hours: 178.0
              },
              health_status: 'at_risk'
            }
          ]
        });
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error fetching students data:', error);
      setIsLoading(false);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/partners/supervisor/requests/pending', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setPendingRequests(data.requests);
      }
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      setProcessingRequest(requestId);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/partners/supervisor/requests/accept/${requestId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        alert('Request accepted! Group has been assigned to you.');
        await fetchPendingRequests();
        await fetchStudentsData();
      } else {
        alert(data.message || 'Failed to accept request');
      }
    } catch (error) {
      alert('Error accepting request. Please try again.');
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      setProcessingRequest(requestId);
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/partners/supervisor/requests/reject/${requestId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        alert('Request rejected.');
        await fetchPendingRequests();
      } else {
        alert(data.message || 'Failed to reject request');
      }
    } catch (error) {
      alert('Error rejecting request. Please try again.');
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleScheduleMeeting = (group) => {
    setSelectedGroup(group);
    setMeetingForm({
      meeting_date: '',
      meeting_time: '',
      duration_minutes: 60,
      location: '',
      agenda: ''
    });
    setShowScheduleModal(true);
  };

  const handleSubmitMeeting = async () => {
    try {
      if (!meetingForm.meeting_date || !meetingForm.meeting_time || !meetingForm.location || !meetingForm.agenda) {
        alert('Please fill all required fields');
        return;
      }

      // Combine date and time
      const meetingDateTime = `${meetingForm.meeting_date}T${meetingForm.meeting_time}:00`;

      const meetingData = {
        group_id: selectedGroup.group_id,
        supervisor_id: user.faculty_id || user.supervisor_id,
        meeting_date: meetingDateTime,
        duration_minutes: parseInt(meetingForm.duration_minutes),
        location: meetingForm.location,
        agenda: meetingForm.agenda
      };

      const response = await meetingService.scheduleMeeting(meetingData);

      if (response.success) {
        alert('Meeting scheduled successfully!');
        setShowScheduleModal(false);
        fetchStudentsData(); // Refresh data
      } else {
        alert(response.error || 'Failed to schedule meeting');
      }
    } catch (error) {
      console.error('Schedule meeting error:', error);
      alert(error.response?.data?.error || 'Failed to schedule meeting');
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 75) return '#10B981';
    if (percentage >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const getHealthStatusColor = (status) => {
    switch (status) {
      case 'excellent': return '#10B981';
      case 'good': return '#3B82F6';
      case 'at_risk': return '#F59E0B';
      case 'needs_attention': return '#EF4444';
      default: return '#64748B';
    }
  };

  const getHealthStatusLabel = (status) => {
    switch (status) {
      case 'excellent': return 'Excellent';
      case 'good': return 'Good';
      case 'at_risk': return 'At Risk';
      case 'needs_attention': return 'Needs Attention';
      default: return status;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const filteredGroups = studentsData?.groups.filter(group => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'active') return group.health_status === 'good' || group.health_status === 'excellent';
    if (filterStatus === 'at_risk') return group.health_status === 'at_risk' || group.health_status === 'needs_attention';
    if (filterStatus === 'excellent') return group.health_status === 'excellent';
    return true;
  }) || [];

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading students data...</p>
      </div>
    );
  }

  return (
    <div className="students-page">
      <header className="students-header">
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

      <aside className={`students-sidebar ${isSidebarOpen ? 'open' : ''}`}>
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
          <button className="nav-item active" onClick={() => navigate('/supervisor/students')}>
            <Group /> <span>My Students</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/logbook')}>
            <Book /> <span>Logbook Review</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/progress')}>
            <TrendingUp /> <span>Progress Review</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/defense-evaluations')}>
            <RateReview /> <span>Defense Evaluations</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/evaluate')}>
            <Assignment /> <span>Proposal Evaluations</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/supervisor/meetings')}>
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

      <main className="students-main">
        <div className="page-header">
          <h2>My Students</h2>
          <p>Manage and monitor your supervised groups</p>
        </div>

        <div className="stats-grid">
          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3B82F6, #60A5FA)' }}>
              <Group />
            </div>
            <div className="stat-content">
              <h3>Total Groups</h3>
              <p className="stat-value">{studentsData?.totalGroups}</p>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10B981, #34D399)' }}>
              <PersonOutline />
            </div>
            <div className="stat-content">
              <h3>Total Students</h3>
              <p className="stat-value">{studentsData?.totalStudents}</p>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #F59E0B, #FBBF24)' }}>
              <Assignment />
            </div>
            <div className="stat-content">
              <h3>Active Projects</h3>
              <p className="stat-value">{studentsData?.activeProjects}</p>
            </div>
          </motion.div>

          <motion.div className="stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' }}>
              <CheckCircle />
            </div>
            <div className="stat-content">
              <h3>Completed Milestones</h3>
              <p className="stat-value">{studentsData?.completedMilestones}</p>
            </div>
          </motion.div>
        </div>

        {pendingRequests.length > 0 && (
          <motion.div
            className="requests-section"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="requests-header">
              <h3><Notifications /> Pending Supervision Requests ({pendingRequests.length})</h3>
              <p>Groups requesting you as their supervisor</p>
            </div>
            <div className="requests-grid">
              {pendingRequests.map((request) => (
                <motion.div
                  key={request.request_id}
                  className="request-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="request-card-header">
                    <div className="request-icon">
                      <Group />
                    </div>
                    <div className="request-info">
                      <h4>Group {request.group.group_id}</h4>
                      <span className="request-date">
                        Requested {new Date(request.requested_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="request-students">
                    <h5><PersonOutline /> Students ({request.group.students.length})</h5>
                    <div className="students-list-compact">
                      {request.group.students.map((student) => (
                        <div key={student.student_id} className="student-compact">
                          <div className="student-avatar-small">
                            {student.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                          </div>
                          <div className="student-details-compact">
                            <span className="student-name-compact">{student.name}</span>
                            <span className="student-reg-compact">{student.registration_number}</span>
                            <span className="student-program-compact">{student.program} - Sem {student.semester}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {request.message && (
                    <div className="request-message">
                      <p>"{request.message}"</p>
                    </div>
                  )}

                  <div className="request-actions">
                    <button
                      className="btn-accept"
                      onClick={() => handleAcceptRequest(request.request_id)}
                      disabled={processingRequest === request.request_id}
                    >
                      {processingRequest === request.request_id ? (
                        <>
                          <div className="spinner-small"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle /> Accept
                        </>
                      )}
                    </button>
                    <button
                      className="btn-reject"
                      onClick={() => handleRejectRequest(request.request_id)}
                      disabled={processingRequest === request.request_id}
                    >
                      <Warning /> Reject
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        <div className="filter-section">
          <button className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`} onClick={() => setFilterStatus('all')}>
            All Groups ({studentsData?.groups.length})
          </button>
          <button className={`filter-btn ${filterStatus === 'active' ? 'active' : ''}`} onClick={() => setFilterStatus('active')}>
            Active ({studentsData?.groups.filter(g => g.health_status === 'good' || g.health_status === 'excellent').length})
          </button>
          <button className={`filter-btn ${filterStatus === 'excellent' ? 'active' : ''}`} onClick={() => setFilterStatus('excellent')}>
            Excellent ({studentsData?.groups.filter(g => g.health_status === 'excellent').length})
          </button>
          <button className={`filter-btn ${filterStatus === 'at_risk' ? 'active' : ''}`} onClick={() => setFilterStatus('at_risk')}>
            At Risk ({studentsData?.groups.filter(g => g.health_status === 'at_risk' || g.health_status === 'needs_attention').length})
          </button>
        </div>

        <div className="groups-grid">
          {filteredGroups.map((group, index) => (
            <motion.div
              key={group.group_id}
              className="student-group-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
            >
              <div className="group-card-header">
                <div className="group-title-section">
                  <h3>{group.proposal.title}</h3>
                  <span className="group-domain">{group.proposal.domain}</span>
                </div>
                <span className="health-badge" style={{ background: getHealthStatusColor(group.health_status) }}>
                  {getHealthStatusLabel(group.health_status)}
                </span>
              </div>

              <div className="group-progress-section">
                <div className="progress-header">
                  <span className="progress-label">Overall Progress</span>
                  <span className="progress-percentage">{group.progress.progress_percentage}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: `${group.progress.progress_percentage}%`, background: getProgressColor(group.progress.progress_percentage) }} />
                </div>
                <div className="progress-details">
                  <span><CheckCircle /> {group.progress.completed_milestones}/{group.progress.total_milestones} Milestones</span>
                  {group.progress.overdue_milestones > 0 && (
                    <span className="overdue-warning"><Warning /> {group.progress.overdue_milestones} Overdue</span>
                  )}
                </div>
              </div>

              <div className="students-section">
                <h4><PersonOutline /> Group Members ({group.students.length})</h4>
                <div className="students-list">
                  {group.students.map((student) => (
                    <div key={student.student_id} className="student-item">
                      <div className="student-avatar"><PersonOutline /></div>
                      <div className="student-info">
                        <span className="student-name">{student.name}</span>
                        <span className="student-reg">{student.registration}</span>
                        <span className="student-program">{student.program}</span>
                        <span className="student-cgpa">CGPA: {student.cgpa}</span>
                      </div>
                      <div className="student-contact">
                        <button className="btn-icon" title="Email"><Email /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="metrics-section">
                <div className="metric-item">
                  <Schedule />
                  <div className="metric-content">
                    <span className="metric-label">Meetings</span>
                    <span className="metric-value">{group.meetings.total}</span>
                  </div>
                </div>
                <div className="metric-item">
                  <Description />
                  <div className="metric-content">
                    <span className="metric-label">Reports</span>
                    <span className="metric-value">{group.reports.total}</span>
                  </div>
                </div>
                <div className="metric-item">
                  <TrendingUp />
                  <div className="metric-content">
                    <span className="metric-label">Avg Rating</span>
                    <span className="metric-value">{group.reports.average_rating}/5</span>
                  </div>
                </div>
                <div className="metric-item">
                  <AccessTime />
                  <div className="metric-content">
                    <span className="metric-label">Total Hours</span>
                    <span className="metric-value">{group.reports.total_hours}</span>
                  </div>
                </div>
              </div>

              <div className="meeting-info-section">
                <div className="meeting-info-item">
                  <span className="info-label">Last Meeting:</span>
                  <span className="info-value">{formatDate(group.meetings.last_meeting)}</span>
                </div>
                <div className="meeting-info-item">
                  <span className="info-label">Next Meeting:</span>
                  <span className="info-value">{formatDate(group.meetings.next_meeting)}</span>
                </div>
                {group.meetings.pending_logbook > 0 && (
                  <div className="meeting-info-item warning">
                    <Warning />
                    <span>{group.meetings.pending_logbook} Pending Logbook Review(s)</span>
                  </div>
                )}
              </div>

              <div className="group-actions">
                <button className="btn-action primary" onClick={() => navigate(`/supervisor/progress/${group.group_id}`)}>
                  <BarChart /> View Progress
                </button>
                <button className="btn-action secondary" onClick={() => navigate(`/supervisor/logbook?group=${group.group_id}`)}>
                  <Book /> Logbook
                </button>
                <button className="btn-action secondary" onClick={() => handleScheduleMeeting(group)}>
                  <Event /> Schedule Meeting
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Schedule Meeting Modal */}
      {showScheduleModal && selectedGroup && (
        <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
          <motion.div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="modal-header">
              <h3>Schedule Meeting</h3>
              <button className="close-btn" onClick={() => setShowScheduleModal(false)}>
                <Close />
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-description">
                Schedule a meeting with: <strong>{selectedGroup.proposal.title}</strong>
              </p>

              <div className="form-group">
                <label>Meeting Date *</label>
                <input
                  type="date"
                  value={meetingForm.meeting_date}
                  onChange={(e) => setMeetingForm({ ...meetingForm, meeting_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label>Meeting Time *</label>
                <input
                  type="time"
                  value={meetingForm.meeting_time}
                  onChange={(e) => setMeetingForm({ ...meetingForm, meeting_time: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Duration (minutes) *</label>
                <select
                  value={meetingForm.duration_minutes}
                  onChange={(e) => setMeetingForm({ ...meetingForm, duration_minutes: e.target.value })}
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                  <option value="120">120 minutes</option>
                </select>
              </div>

              <div className="form-group">
                <label>Location * (min 3 characters)</label>
                <input
                  type="text"
                  value={meetingForm.location}
                  onChange={(e) => setMeetingForm({ ...meetingForm, location: e.target.value })}
                  placeholder="e.g., Office 305, Zoom Link, etc."
                  required
                />
              </div>

              <div className="form-group">
                <label>Agenda * (min 10 characters)</label>
                <textarea
                  value={meetingForm.agenda}
                  onChange={(e) => setMeetingForm({ ...meetingForm, agenda: e.target.value })}
                  placeholder="What will be discussed in this meeting?"
                  rows="4"
                  required
                />
              </div>

              <div className="group-details">
                <h4>Group Members</h4>
                {selectedGroup.students.map((student) => (
                  <div key={student.student_id} className="detail-item">
                    <PersonOutline />
                    <span>{student.name} ({student.registration})</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowScheduleModal(false)}>
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleSubmitMeeting}
              >
                <Event /> Schedule Meeting
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default SupervisorStudents;
