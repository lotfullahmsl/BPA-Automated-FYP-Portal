// src/pages/Student/StudentDefense.jsx
/**
 * Student Defense Schedule Page
 * Route: /student/defense
 * Purpose: View scheduled defenses and preparation details
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CalendarToday, AccessTime, Place, Schedule, CheckCircle, EventNote,
  Person, Business, Mail, CopyAll, EventAvailable,
  CheckBox, CheckBoxOutlineBlank, Download, History
} from '@mui/icons-material';
import universityLogo from '../../assets/university-logo.png';
import './StudentDefense.css';

const StudentDefense = () => {
  const navigate = useNavigate();
  const [currentDate] = useState(new Date('2025-12-06'));
  const [defenseDate] = useState(new Date('2025-12-20'));
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0 });
  const [copied, setCopied] = useState(false);

  // Mock data
  const upcomingDefense = {
    type: 'Final',
    date: 'Dec 20, 2025',
    time: '2:00 PM - 2:45 PM',
    venue: 'Room A-101 or Zoom: https://zoom.us/j/123456789',
    duration: '45 minutes',
    status: 'Scheduled'
  };

  const panelMembers = [
    { name: 'Dr. Jane Smith', role: 'Supervisor', photo: 'https://via.placeholder.com/50?text=JS', designation: 'Associate Professor', email: 'jane.smith@university.edu' },
    { name: 'Prof. John Doe', role: 'Chair', photo: 'https://via.placeholder.com/50?text=JD', designation: 'Professor', email: 'john.doe@university.edu' },
    { name: 'Dr. Alice Johnson', role: 'Internal', photo: 'https://via.placeholder.com/50?text=AJ', designation: 'Assistant Professor', email: 'alice.johnson@university.edu' },
    { name: 'Dr. Bob Lee', role: 'External', photo: 'https://via.placeholder.com/50?text=BL', designation: 'Industry Expert', email: 'bob.lee@external.org' }
  ];

  const preparationChecklist = [
    { item: 'Upload presentation (48 hours before)', completed: false },
    { item: 'Upload documentation', completed: false },
    { item: 'Test demo environment', completed: true },
    { item: 'Review panel feedback', completed: false },
    { item: 'Test Zoom connection', completed: false }
  ];

  const [checklist, setChecklist] = useState(preparationChecklist);

  const pastDefenses = [
    { type: 'Midterm', date: 'Nov 15, 2025', status: 'Completed' },
    { type: 'Proposal', date: 'Oct 10, 2025', status: 'Completed' }
  ];

  // Countdown logic
  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      const diff = defenseDate - now;
      if (diff < 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setCountdown({ days, hours, minutes });
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 60000);
    return () => clearInterval(interval);
  }, [defenseDate]);

  // Toggle checklist items
  const toggleChecklist = (index) => {
    const updated = [...checklist];
    updated[index].completed = !updated[index].completed;
    setChecklist(updated);
  };

  // Copy Zoom link
  const copyZoomLink = async () => {
    const zoomLink = upcomingDefense.venue.includes('Zoom') ? upcomingDefense.venue.split('Zoom: ')[1] : '';
    if (zoomLink && navigator.clipboard) {
      await navigator.clipboard.writeText(zoomLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Add to calendar (ICS)
  const addToCalendar = () => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:${upcomingDefense.type} Defense
DTSTART:${defenseDate.toISOString().replace(/[:-]|\.\d{3}/g, '')}
DTEND:${new Date(defenseDate.getTime() + 45 * 60000).toISOString().replace(/[:-]|\.\d{3}/g, '')}
LOCATION:${upcomingDefense.venue}
DESCRIPTION:Duration: ${upcomingDefense.duration}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${upcomingDefense.type}_Defense.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Calendar
  const generateCalendar = () => {
    const year = 2025;
    const month = 11;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let day = 1; day <= daysInMonth; day++) days.push(day);
    return days;
  };

  const calendarDays = generateCalendar();
  const highlightedDay = defenseDate.getDate();

  // Navigate back
  const handleBack = () => navigate('/student/dashboard');

  return (
    <div className="defense-page">
      
      {/* Header */}
      <motion.div className="page-header" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <button className="back-btn" onClick={handleBack}>← Back to Dashboard</button>
        <div className="header-content">
          <CalendarToday className="header-icon" />
          <div>
            <h1>Defense Schedule</h1>
            <p>Manage your upcoming defenses and preparations</p>
          </div>
        </div>
      </motion.div>

      <div className="defense-wrapper">
        <div className="defense-grid">

          {/* Calendar */}
          <motion.div className="widget-card calendar-card">
            <div className="card-header">
              <CalendarToday className="card-icon" />
              <h3>December 2025</h3>
            </div>

            <div className="calendar-container">
              <div className="calendar-header">
                <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
              </div>

              <div className="calendar-grid">
                {calendarDays.map((day, index) => (
                  <div key={index} className={`calendar-day ${day === highlightedDay ? 'highlighted' : ''}`}>
                    {day}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Countdown */}
          <motion.div className="widget-card countdown-card">
            <div className="card-header">
              <AccessTime className="card-icon" />
              <h3>Time to Defense</h3>
            </div>
            <div className="countdown-display">
              <div className="countdown-item">
                <span className="countdown-number">{countdown.days}</span>
                <span className="countdown-label">Days</span>
              </div>
              <div className="countdown-item">
                <span className="countdown-number">{countdown.hours}</span>
                <span className="countdown-label">Hours</span>
              </div>
              <div className="countdown-item">
                <span className="countdown-number">{countdown.minutes}</span>
                <span className="countdown-label">Minutes</span>
              </div>
            </div>
          </motion.div>

          {/* Defense Details */}
          <motion.div className="widget-card details-card">
            <div className="card-header">
              <EventNote className="card-icon" />
              <h3>Upcoming Defense Details</h3>
            </div>

            <div className="defense-badge">{upcomingDefense.type}</div>
            <p><strong>Date & Time:</strong> {upcomingDefense.date} {upcomingDefense.time}</p>
            <p><strong>Venue:</strong> {upcomingDefense.venue}</p>
            <p><strong>Duration:</strong> {upcomingDefense.duration}</p>
            <p><strong>Status:</strong> <span className={`status ${upcomingDefense.status.toLowerCase()}`}>{upcomingDefense.status}</span></p>

            <div className="detail-actions">
              <button className="action-btn copy-btn" onClick={copyZoomLink}>
                <CopyAll /> {copied ? 'Copied!' : 'Copy Zoom Link'}
              </button>

              <button className="action-btn calendar-btn" onClick={addToCalendar}>
                <EventAvailable /> Add to Calendar
              </button>
            </div>
          </motion.div>

          {/* Panel Members */}
          <motion.div className="widget-card panel-card">
            <div className="card-header">
              <Person className="card-icon" />
              <h3>Panel Members</h3>
            </div>

            <ul className="panel-list">
              {panelMembers.map((member, index) => (
                <li key={index} className="panel-item">
                  <img src={member.photo} alt={member.name} className="panel-photo" />
                  <div className="panel-info">
                    <div className="panel-name-role">
                      <span>{member.name}</span>
                      <span className="panel-role">{member.role}</span>
                    </div>
                    <p>{member.designation}</p>
                    <p className="panel-email"><Mail /> {member.email}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Checklist */}
          <motion.div className="widget-card checklist-card">
            <div className="card-header">
              <CheckCircle className="card-icon" />
              <h3>Preparation Checklist</h3>
            </div>

            <ul className="checklist-list">
              {checklist.map((item, index) => (
                <li key={index} className="checklist-item" onClick={() => toggleChecklist(index)}>
                  {item.completed ? <CheckBox /> : <CheckBoxOutlineBlank />}
                  <span className={item.completed ? 'completed' : ''}>{item.item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* History */}
          <motion.div className="widget-card history-card">
            <div className="card-header">
              <History className="card-icon" />
              <h3>Past Defenses</h3>
            </div>

            <ul className="history-list">
              {pastDefenses.map((defense, index) => (
                <li key={index} className="history-item">
                  <span>{defense.type}</span>
                  <span>{defense.date}</span>
                  <span className={`history-status ${defense.status.toLowerCase()}`}>{defense.status}</span>
                </li>
              ))}
            </ul>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default StudentDefense;
