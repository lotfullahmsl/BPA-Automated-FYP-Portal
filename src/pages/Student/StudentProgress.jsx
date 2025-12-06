// src/pages/Student/StudentProgress.jsx
/**
 * Progress Tracking Page
 * Route: /student/progress
 * Purpose: Visual representation of FYP progress
 * Related Processes: 32-33
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Assessment, Timeline, CheckCircle, GitHub, People, AccessTime, BarChart, PieChart,
  ArrowBack, Check, RadioButtonUnchecked
} from '@mui/icons-material';
import './StudentProgress.css';

const StudentProgress = () => {
  const navigate = useNavigate();
  const [selectedPhase, setSelectedPhase] = useState(null);

  // Mock data
  const overallProgress = 65;
  const phases = [
    { name: 'Project Selection', completed: true },
    { name: 'Proposal Preparation', completed: true },
    { name: 'Proposal Submission', completed: true },
    { name: 'Proposal Defense', completed: true },
    { name: 'SRS Development', completed: false },
    { name: 'Initial Defense', completed: false }, // Current phase
    { name: 'Implementation', completed: false },
    { name: 'Midterm Defense', completed: false },
    { name: 'Final Defense', completed: false }
  ];

  const milestones = [
    { title: 'Proposal Approved', completed: true },
    { title: 'Proposal Defense Passed', completed: true },
    { title: 'Supervisor Assigned', completed: true },
    { title: 'SRS Approved', completed: false },
    { title: 'Regular Meetings (10+ meetings)', completed: false },
    { title: 'Initial Defense Passed', completed: false },
    { title: 'Midterm Defense Passed', completed: false },
    { title: 'Testing Completed', completed: false },
    { title: 'Final Documents Submitted', completed: false },
    { title: 'Final Defense Passed', completed: false }
  ];

  const githubData = {
    repo: 'fyp-project-2025',
    link: 'https://github.com/user/fyp-project-2025',
    commitsTotal: 45,
    contributors: [
      { name: 'John Doe', commits: 30 },
      { name: 'Alice Johnson', commits: 10 },
      { name: 'Bob Lee', commits: 5 }
    ],
    recentCommits: [
      { message: 'Add initial UI components', date: 'Dec 5, 2025' },
      { message: 'Fix login bug', date: 'Dec 4, 2025' },
      { message: 'Update README', date: 'Dec 3, 2025' },
      { message: 'Add authentication', date: 'Dec 2, 2025' },
      { message: 'Initial commit', date: 'Dec 1, 2025' }
    ]
  };

  const meetingStats = {
    total: 8,
    upcoming: 2,
    averageDuration: '45 min'
  };

  const studyHours = [
    { week: 'W1', hours: 15 },
    { week: 'W2', hours: 18 },
    { week: 'W3', hours: 20 },
    { week: 'W4', hours: 22 },
    { week: 'W5', hours: 25 },
    { week: 'W6', hours: 28 },
    { week: 'W7', hours: 30 },
    { week: 'W8', hours: 32 }
  ];

  const documentStatus = { submitted: 6, pending: 4 };

  const handleBackToDashboard = () => {
    navigate('/student/dashboard');
  };

  const handlePhaseClick = (phase, index) => {
    setSelectedPhase(index === phases.findIndex(p => !p.completed) ? phases[index] : null);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 12 } }
  };

  return (
    <div className="progress-page">
      <div className="progress-header">
        <button className="back-btn" onClick={handleBackToDashboard}>
          <ArrowBack /> Back to Dashboard
        </button>
        <div className="header-content">
          <Assessment className="header-icon" />
          <h1>Progress Tracking</h1>
        </div>
      </div>

      <div className="progress-wrapper">
        <motion.div 
          className="progress-grid" 
          variants={containerVariants} 
          initial="hidden" 
          animate="visible"
        >
          {/* Overall Progress Bar */}
          <motion.div className="widget-card progress-bar-card" variants={itemVariants}>
            <div className="card-header">
              <BarChart className="card-icon" />
              <h3>Overall Progress</h3>
            </div>
            <div className="progress-bar-container">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
              <span className="progress-text">{overallProgress}% Complete</span>
            </div>
          </motion.div>

          {/* Phase Timeline */}
          <motion.div className="widget-card timeline-card" variants={itemVariants}>
            <div className="card-header">
              <Timeline className="card-icon" />
              <h3>Phase Timeline</h3>
            </div>
            <div className="timeline-container">
              <div className="timeline-line"></div>
              {phases.map((phase, index) => {
                const isCompleted = phase.completed;
                const isCurrent = index === 4; // Mock current as SRS Development
                return (
                  <div 
                    key={index} 
                    className={`timeline-phase ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                    onClick={() => handlePhaseClick(phase, index)}
                  >
                    <div className="phase-circle">
                      {isCompleted ? <Check className="checkmark" /> : <RadioButtonUnchecked />}
                    </div>
                    <div className="phase-content">
                      <span className="phase-name">{phase.name}</span>
                      {selectedPhase === phase && (
                        <motion.div 
                          className="phase-details" 
                          initial={{ opacity: 0 }} 
                          animate={{ opacity: 1 }}
                        >
                          Details for {phase.name}
                        </motion.div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Milestone Checklist */}
          <motion.div className="widget-card milestones-card" variants={itemVariants}>
            <div className="card-header">
              <CheckCircle className="card-icon" />
              <h3>Milestone Checklist</h3>
            </div>
            <ul className="milestones-list">
              {milestones.map((milestone, index) => (
                <li key={index} className={milestone.completed ? 'completed' : ''}>
                  {milestone.completed ? <Check /> : <RadioButtonUnchecked />}
                  <span>{milestone.title}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* GitHub Widget */}
          <motion.div className="widget-card github-card" variants={itemVariants}>
            <div className="card-header">
              <GitHub className="card-icon" />
              <h3>GitHub Repository</h3>
            </div>
            <div className="github-repo">
              <a href={githubData.link} className="repo-name" target="_blank" rel="noopener noreferrer">
                {githubData.repo}
              </a>
              <p className="commits-total">Total Commits: {githubData.commitsTotal}</p>
            </div>
            <div className="github-contributors">
              <h4>Contributors</h4>
              <ul>
                {githubData.contributors.map((contrib, index) => (
                  <li key={index}>{contrib.name}: {contrib.commits} commits</li>
                ))}
              </ul>
            </div>
            <div className="recent-commits">
              <h4>Recent Commits</h4>
              <ul>
                {githubData.recentCommits.slice(0, 5).map((commit, index) => (
                  <li key={index}>{commit.message} - {commit.date}</li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Meeting Statistics */}
          <motion.div className="widget-card meetings-card" variants={itemVariants}>
            <div className="card-header">
              <People className="card-icon" />
              <h3>Meeting Statistics</h3>
            </div>
            <div className="meeting-stats">
              <div className="stat-item">
                <span className="stat-number">{meetingStats.total}</span>
                <span className="stat-label">Total Meetings</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{meetingStats.upcoming}</span>
                <span className="stat-label">Upcoming</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">45 min</span>
                <span className="stat-label">Avg Duration</span>
              </div>
            </div>
          </motion.div>

          {/* Study Hours Widget */}
          <motion.div className="widget-card study-hours-card" variants={itemVariants}>
            <div className="card-header">
              <AccessTime className="card-icon" />
              <h3>Weekly Study Hours</h3>
            </div>
            <div className="study-hours-wrapper">
              <div className="study-hours-chart">
                {studyHours.map((weekData, index) => (
                  <div key={index} className="bar-container">
                    <div 
                      className="hour-bar" 
                      style={{ height: `${(weekData.hours / 40) * 100}%` }}
                    >
                      <span>{weekData.hours}h</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hours-labels">
                {studyHours.map((weekData, index) => (
                  <span key={index}>{weekData.week}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Progress Trend Line Chart (Mock) */}
          <motion.div className="widget-card trend-chart-card" variants={itemVariants}>
            <div className="card-header">
              <BarChart className="card-icon" />
              <h3>Progress Trend (Weekly)</h3>
            </div>
            <div className="trend-chart">
              {studyHours.map((week, index) => (
                <div key={index} className="trend-point" style={{ left: `${(index / (studyHours.length - 1)) * 100}%` }}>
                  <div className="point" style={{ height: `${week.hours}px` }}></div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Document Status Pie Chart (Mock) */}
          <motion.div className="widget-card pie-chart-card" variants={itemVariants}>
            <div className="card-header">
              <PieChart className="card-icon" />
              <h3>Document Status</h3>
            </div>
            <div className="pie-chart-container">
              <div 
                className="pie-chart" 
                style={{ 
                  background: `conic-gradient(green ${360 * (documentStatus.submitted / (documentStatus.submitted + documentStatus.pending))}deg, gray 0deg)` 
                }}
              >
                <div className="pie-center">
                  <span>{Math.round(documentStatus.submitted / (documentStatus.submitted + documentStatus.pending) * 100)}%</span>
                </div>
              </div>
            </div>
            <div className="pie-legend">
              <span className="legend-item">Submitted: {documentStatus.submitted}</span>
              <span className="legend-item">Pending: {documentStatus.pending}</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentProgress;