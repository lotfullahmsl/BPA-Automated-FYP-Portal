// src/pages/Student/Documents.jsx
/**
 * Documents Page
 * Route: /student/documents
 * Purpose: Manage all project documents
 * Related Processes: 21-25, 46-50
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Added for navigation
import { motion } from 'framer-motion';
import {
  UploadFile, Search, ViewModule, ViewList, ArrowDropDown,
  PictureAsPdf, Description, Assignment, FileCopy,
  Download, Delete, Preview, History, ArrowBack // Added ArrowBack icon
} from '@mui/icons-material';
import './DocumentsPage.css';

const dummyDocuments = [
  {
    id: 1,
    name: 'Project Proposal',
    type: 'Proposal',
    date: '2025-11-01',
    size: '120 KB',
    version: 2,
    status: 'Submitted',
    plagiarism: 5
  },
  {
    id: 2,
    name: 'SRS Document',
    type: 'SRS',
    date: '2025-11-05',
    size: '320 KB',
    version: 1,
    status: 'Approved',
    plagiarism: 0
  },
  {
    id: 3,
    name: 'Thesis Draft',
    type: 'Thesis Draft',
    date: '2025-11-10',
    size: '1.2 MB',
    version: 3,
    status: 'Draft',
    plagiarism: null
  },
  {
    id: 4,
    name: 'Presentation Slides',
    type: 'Presentation',
    date: '2025-11-12',
    size: '450 KB',
    version: 1,
    status: 'Submitted',
    plagiarism: null
  },
];

const Documents = () => {
  const navigate = useNavigate(); // Added hook for navigation
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDocs = dummyDocuments.filter(doc =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBackToDashboard = () => {
    navigate('/student/dashboard');
  };

  return (
    <div className="documents-page">

      {/* Header */}
      <div className="documents-header">
        <div className="header-left">
          <button className="back-btn" onClick={handleBackToDashboard}>
            <ArrowBack /> Back to Dashboard
          </button>
          <h1>Project Documents</h1>
        </div>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="view-toggle" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
            {viewMode === 'grid' ? <ViewList /> : <ViewModule />}
          </button>
          <button className="upload-btn">
            <UploadFile /> Upload Document
          </button>
        </div>
      </div>

      {/* Filter / Sort */}
      <div className="filter-sort-bar">
        <div className="filters">
          <select>
            <option value="">All Types</option>
            <option value="Proposal">Proposal</option>
            <option value="SRS">SRS</option>
            <option value="Thesis Draft">Thesis Draft</option>
            <option value="Thesis Final">Thesis Final</option>
            <option value="Presentation">Presentation</option>
            <option value="Logbook">Logbook</option>
            <option value="Other">Other</option>
          </select>
          <select>
            <option value="">All Status</option>
            <option value="Draft">Draft</option>
            <option value="Submitted">Submitted</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <div className="sort">
          <span>Sort By</span>
          <select>
            <option value="date">Date</option>
            <option value="name">Name</option>
            <option value="size">Size</option>
          </select>
          <ArrowDropDown />
        </div>
      </div>

      {/* Documents Grid/List */}
      <div className={`documents-container ${viewMode}`}>
        {filteredDocs.map(doc => (
          <motion.div key={doc.id} className="document-card" whileHover={{ scale: 1.02 }}>
            <div className="doc-type">
              {doc.type === 'Proposal' && <Description />}
              {doc.type === 'SRS' && <Assignment />}
              {doc.type === 'Thesis Draft' && <FileCopy />}
              {doc.type === 'Presentation' && <PictureAsPdf />}
              <span className="type-badge">{doc.type}</span>
            </div>
            <h3 className="doc-name">{doc.name}</h3>
            <p className="doc-info">Date: {doc.date}</p>
            <p className="doc-info">Size: {doc.size}</p>
            <p className="doc-info">Version: {doc.version}</p>
            <p className={`doc-status ${doc.status.toLowerCase()}`}>{doc.status}</p>
            {doc.plagiarism !== null && <p className="doc-plagiarism">Plagiarism: {doc.plagiarism}%</p>}
            <div className="doc-actions">
              <button><Download /> Download</button>
              <button><Preview /> Preview</button>
              <button><Delete /> Delete</button>
              <button><History /> Versions</button>
            </div>
          </motion.div>
        ))}
      </div>

    </div>
  );
};

export default Documents;