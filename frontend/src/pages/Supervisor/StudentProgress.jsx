// src/pages/Supervisor/StudentProgress.jsx

import React, { useState } from 'react';
import './StudentProgress.css'; // Scoped CSS

const StudentProgress = ({ studentId }) => {
  const [expandedRow, setExpandedRow] = useState(null);

  // Mock data - replace with API calls
  const studentData = {
    names: 'John Doe & Jane Smith',
    projectTitle: 'Advanced Machine Learning for Healthcare',
    registrationNumbers: '2023-CS-001 & 2023-CS-002',
    emails: 'john@example.com, jane@example.com',
    overallProgress: 75,
    phases: [
      { name: 'Phase 1: Research', completed: true, due: '2024-10-01' },
      { name: 'Phase 2: Development', completed: true, due: '2024-11-01' },
      { name: 'Phase 3: Testing', completed: false, due: '2024-12-01' },
      { name: 'Phase 4: Review', completed: false, due: '2025-01-01' }
    ],
    milestones: [
      { task: 'Literature Review', completed: true },
      { task: 'Prototype Design', completed: true },
      { task: 'Implementation', completed: false },
      { task: 'Testing & Evaluation', completed: false }
    ],
    github: {
      repoLink: 'https://github.com/team-project/ml-healthcare',
      commits: [5, 3, 8, 2, 6, 4, 7, 1, 9, 3], // Last 10 days mock
      recentCommits: [
        { date: '2024-11-30', message: 'Added model training script', author: 'John Doe' },
        { date: '2024-11-28', message: 'Fixed data preprocessing bugs', author: 'Jane Smith' }
      ]
    },
    meetings: [
      { id: 1, date: '2024-11-15', duration: '45 min', summary: 'Discussed Phase 2 progress', verified: true },
      { id: 2, date: '2024-10-20', duration: '30 min', summary: 'Initial project review', verified: false },
      { id: 3, date: '2024-09-10', duration: '60 min', summary: 'Kickoff meeting', verified: true }
    ],
    documents: [
      { name: 'Proposal.pdf', uploadDate: '2024-09-01', size: '2.5 MB' },
      { name: 'Progress Report.docx', uploadDate: '2024-11-01', size: '1.2 MB' }
    ],
    defenses: {
      upcoming: [{ date: '2025-02-15', type: 'Mid-term Defense' }],
      past: [{ date: '2024-10-05', type: 'Proposal Defense', result: 'Approved' }]
    }
  };

  const toggleRow = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const downloadDoc = (name) => {
    // Mock download
    console.log(`Downloading ${name}`);
  };

  const CommitGraph = ({ commits }) => (
    <div className="commit-graph">
      {commits.slice(-7).map((commit, index) => (
        <div key={index} className="commit-bar" style={{ height: `${commit * 10}px` }}></div>
      ))}
    </div>
  );

  // Dynamic conic gradient for progress circle
  const progressAngle = studentData.overallProgress * 3.6;

  return (
    <div className="student-progress-page">
      {/* Student Header */}
      <header className="student-header">
        <div className="header-info">
          <h1 className="student-names">{studentData.names}</h1>
          <p className="project-title">{studentData.projectTitle}</p>
          <p className="reg-numbers">{studentData.registrationNumbers}</p>
          <p className="emails">{studentData.emails}</p>
        </div>
      </header>

      <main className="student-main">
        {/* Progress Section */}
        <section className="progress-section">
          <h2>Progress Overview</h2>
          <div className="overall-progress">
            <div 
              className="progress-circle"
              style={{
                background: `conic-gradient(var(--secondary-blue) 0deg, var(--secondary-blue) ${progressAngle}deg, var(--gray-light) ${progressAngle}deg 360deg)`
              }}
            >
              <span className="percentage">{studentData.overallProgress}%</span>
            </div>
            <p className="progress-label">Overall Completion</p>
          </div>

          <div className="phase-timeline">
            <h3>Phase Timeline</h3>
            <ul className="timeline">
              {studentData.phases.map((phase, index) => (
                <li key={index} className={phase.completed ? 'completed' : ''}>
                  <span className="phase-name">{phase.name}</span>
                  <span className="due-date">Due: {phase.due}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="milestone-checklist">
            <h3>Milestone Checklist</h3>
            <ul className="checklist">
              {studentData.milestones.map((milestone, index) => (
                <li key={index} className={milestone.completed ? 'completed' : ''}>
                  <input type="checkbox" checked={milestone.completed} readOnly />
                  <span className="milestone-task">{milestone.task}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* GitHub Activity */}
        <section className="github-section">
          <h2>GitHub Activity</h2>
          <div className="github-link">
            <a href={studentData.github.repoLink} target="_blank" rel="noopener noreferrer">Repository Link</a>
          </div>
          <div className="commits-graph">
            <h3>Commits (Last 60 Days)</h3>
            <CommitGraph commits={studentData.github.commits} />
          </div>
          <div className="recent-commits">
            <h3>Recent Commits</h3>
            <ul>
              {studentData.github.recentCommits.map((commit, index) => (
                <li key={index}>
                  <strong>{commit.date}:</strong> {commit.message} by {commit.author}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Meeting History */}
        <section className="meetings-section">
          <h2>Meeting History</h2>
          <table className="meetings-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Duration</th>
                <th>Summary</th>
                <th>Verified</th>
              </tr>
            </thead>
            <tbody>
              {studentData.meetings.map((meeting) => (
                <React.Fragment key={meeting.id}>
                  <tr onClick={() => toggleRow(meeting.id)} className={expandedRow === meeting.id ? 'expanded' : ''}>
                    <td>{meeting.date}</td>
                    <td>{meeting.duration}</td>
                    <td>{meeting.summary}</td>
                    <td className={meeting.verified ? 'verified' : 'pending'}>{meeting.verified ? 'Yes' : 'No'}</td>
                  </tr>
                  {expandedRow === meeting.id && (
                    <tr className="details-row">
                      <td colSpan="4">
                        <div className="meeting-details">
                          <p><strong>Full Notes:</strong> Detailed discussion on implementation challenges and next steps.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </section>

        {/* Documents */}
        <section className="documents-section">
          <h2>Documents</h2>
          <ul className="documents-list">
            {studentData.documents.map((doc, index) => (
              <li key={index}>
                <span className="doc-info">
                  {doc.name} ({doc.size}) - {doc.uploadDate}
                </span>
                <button onClick={() => downloadDoc(doc.name)} className="download-btn">Download</button>
              </li>
            ))}
          </ul>
        </section>

        {/* Defenses */}
        <section className="defenses-section">
          <h2>Defenses</h2>
          <div className="upcoming-defenses">
            <h3>Upcoming</h3>
            <ul>
              {studentData.defenses.upcoming.map((defense, index) => (
                <li key={index}>{defense.date} - {defense.type}</li>
              ))}
            </ul>
          </div>
          <div className="past-defenses">
            <h3>Past</h3>
            <ul>
              {studentData.defenses.past.map((defense, index) => (
                <li key={index}>{defense.date} - {defense.type}: {defense.result}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="action-btn feedback">Add Feedback</button>
          <button className="action-btn schedule">Schedule Meeting</button>
          <button className="action-btn email">Email Student</button>
        </div>
      </main>
    </div>
  );
};

export default StudentProgress;