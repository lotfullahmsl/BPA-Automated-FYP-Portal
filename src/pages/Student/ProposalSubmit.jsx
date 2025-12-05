/**
 * Proposal Submission Page
 * Route: /student/proposal/submit
 * Purpose: Multi-step form to submit FYP proposal
 * Enhanced with professional header (user on left, branding on right), fixed Quill focus, improved mobile UX.
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowBack, ArrowForward, Save, Upload, Description, CheckCircle, Error as ErrorIcon,
  Close, Warning, Person, Info 
} from '@mui/icons-material';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import universityLogo from '../../assets/university-logo.png'; // From src/assets/university-logo.png
import './ProposalSubmit.css';

const ProposalSubmit = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({ name: 'John Doe' });
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState(new Set()); // Track completed steps
  const [formData, setFormData] = useState({
    title: '',
    domain: '',
    keywords: [],
    problemStatement: '',
    objectives: '',
    methodology: '',
    expectedOutcomes: '',
    technologies: []
  });
  const [errors, setErrors] = useState({});
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDraft, setIsDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proposalId, setProposalId] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const titleRef = useRef(null);
  const domainRef = useRef(null);
  const keywordsRef = useRef(null);
  const problemRef = useRef(null);
  const objectivesRef = useRef(null);
  const methodologyRef = useRef(null);
  const outcomesRef = useRef(null);
  const technologiesRef = useRef(null);
  const fileInputRef = useRef(null);

  const getTextLength = useCallback((html) => html.replace(/<[^>]*>/g, '').trim().length, []);
  const getPlainText = useCallback((html) => html.replace(/<[^>]*>/g, '').trim(), []);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Auto-focus on step change with improved Quill focus
  useEffect(() => {
    switch (currentStep) {
      case 1:
        titleRef.current?.focus();
        break;
      case 2:
        setTimeout(() => {
          const editor = problemRef.current?.querySelector('.ql-editor');
          if (editor) {
            editor.focus();
            // Force focus on Quill instance
            const quill = problemRef.current.getEditor();
            if (quill) quill.focus();
          }
        }, 150);
        break;
      case 3:
        setTimeout(() => {
          const editor = methodologyRef.current?.querySelector('.ql-editor');
          if (editor) {
            editor.focus();
            const quill = methodologyRef.current.getEditor();
            if (quill) quill.focus();
          }
        }, 150);
        break;
      case 4:
        fileInputRef.current?.focus();
        break;
      default:
        break;
    }
  }, [currentStep]);

  // Auto-save every 30 seconds if not on final step or draft mode
  useEffect(() => {
    if (currentStep < 4 || isDraft) {
      const interval = setInterval(saveDraft, 30000);
      return () => clearInterval(interval);
    }
  }, [formData, currentStep, isDraft]);

  // Load draft on mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('proposalDraft');
    if (savedDraft) {
      const parsed = JSON.parse(savedDraft);
      setFormData({
        ...parsed.formData,
        keywords: parsed.formData.keywords || [],
        technologies: parsed.formData.technologies || []
      });
      setUploadedFile(parsed.uploadedFile ? new File([], parsed.uploadedFile.name, { type: 'application/pdf' }) : null);
      setProposalId(parsed.id);
      setCurrentStep(parsed.step);
      setCompletedSteps(new Set(parsed.completedSteps || []));
      setIsDraft(true);
    }
  }, []);

  const validateStep = useCallback((step) => {
    const newErrors = {};
    switch (step) {
      case 1:
        if (!formData.title?.trim() || formData.title.length < 10 || formData.title.length > 500) {
          newErrors.title = 'Title is required and must be 10-500 characters';
        }
        if (!formData.domain) {
          newErrors.domain = 'Domain is required';
        }
        if (formData.keywords.length === 0) {
          newErrors.keywords = 'At least one keyword is required';
        }
        break;
      case 2:
        if (getTextLength(formData.problemStatement) < 100) {
          newErrors.problemStatement = 'Problem statement is required and must be at least 100 characters';
        }
        if (getTextLength(formData.objectives) < 50) {
          newErrors.objectives = 'Objectives are required and must be at least 50 characters';
        }
        break;
      case 3:
        if (getTextLength(formData.methodology) < 100) {
          newErrors.methodology = 'Methodology is required and must be at least 100 characters';
        }
        if (getTextLength(formData.expectedOutcomes) === 0) {
          newErrors.expectedOutcomes = 'Expected outcomes are required';
        }
        if (formData.technologies.length === 0) {
          newErrors.technologies = 'At least one technology is required';
        }
        break;
      case 4:
        if (!uploadedFile) {
          newErrors.uploadedFile = 'PDF upload is required';
        } else if (uploadedFile.size > 10 * 1024 * 1024) {
          newErrors.uploadedFile = 'File must be max 10MB';
        } else if (uploadedFile.type !== 'application/pdf') {
          newErrors.uploadedFile = 'Only PDF files are allowed';
        }
        break;
      default:
        break;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, uploadedFile, getTextLength]);

  const handleInputChange = useCallback((e, field) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }, [errors]);

  const handleQuillChange = useCallback((value, field) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  }, [errors]);

  const handleQuillFocus = useCallback((editorRef, field) => {
    // Ensure focus persists after first character
    const editor = editorRef.current?.querySelector('.ql-editor');
    if (editor) {
      editor.addEventListener('blur', () => {
        setTimeout(() => {
          if (document.activeElement !== editor) {
            editor.focus();
          }
        }, 10);
      }, { once: true });
    }
  }, []);

  const handleChipsInput = useCallback((e, field) => {
    if (e.key === ',' || e.key === 'Enter') {
      e.preventDefault();
      const trimmed = e.target.value.trim();
      if (trimmed && !formData[field].includes(trimmed)) {
        setFormData(prev => ({ ...prev, [field]: [...prev[field], trimmed] }));
      }
      e.target.value = '';
    }
  }, [formData]);

  const removeChip = useCallback((index, field) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  }, []);

  const handleFileDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type === 'application/pdf' && file.size <= 10 * 1024 * 1024) {
      setUploadedFile(file);
      setErrors(prev => ({ ...prev, uploadedFile: '' }));
    } else {
      setErrors(prev => ({ ...prev, uploadedFile: 'Invalid file: PDF only, max 10MB' }));
    }
  }, []);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0];
    if (file?.type === 'application/pdf' && file.size <= 10 * 1024 * 1024) {
      setUploadedFile(file);
      setErrors(prev => ({ ...prev, uploadedFile: '' }));
    } else {
      setErrors(prev => ({ ...prev, uploadedFile: 'Invalid file: PDF only, max 10MB' }));
      e.target.value = '';
    }
  }, []);

  const saveDraft = useCallback(async () => {
    try {
      const draftData = {
        id: proposalId || Date.now().toString(),
        step: currentStep,
        formData,
        uploadedFile: uploadedFile ? { name: uploadedFile.name, size: uploadedFile.size, type: uploadedFile.type } : null,
        completedSteps: Array.from(completedSteps),
        timestamp: new Date().toISOString()
      };
      localStorage.setItem('proposalDraft', JSON.stringify(draftData));
      setIsDraft(true);
    } catch (error) {
      console.error('Draft save failed', error);
    }
  }, [formData, currentStep, proposalId, uploadedFile, completedSteps]);

  const nextStep = useCallback(() => {
    if (validateStep(currentStep)) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(prev => prev + 1);
    }
  }, [currentStep, validateStep]);

  const prevStep = useCallback(() => {
    setCurrentStep(prev => prev - 1);
  }, []);

  const submitProposal = useCallback(async () => {
    if (!validateStep(4)) return;
    setIsSubmitting(true);
    setShowConfirmation(false);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const newProposalId = `PROP-${Date.now()}`;
      setSuccessMessage(`Proposal submitted successfully! Proposal ID: ${newProposalId}`);
      localStorage.removeItem('proposalDraft');
      setFormData({
        title: '',
        domain: '',
        keywords: [],
        problemStatement: '',
        objectives: '',
        methodology: '',
        expectedOutcomes: '',
        technologies: []
      });
      setUploadedFile(null);
      setCompletedSteps(new Set());
      setCurrentStep(1);
      setIsDraft(false);
      setProposalId(newProposalId);
    } catch (error) {
      console.error('Submission failed', error);
      alert('Submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [validateStep]);

  const renderChips = useCallback((chips, field) => (
    <div className="chips-container">
      {chips.map((chip, i) => (
        <span key={i} className="chip">
          {chip}
          <button type="button" onClick={() => removeChip(i, field)} aria-label="Remove chip">
            <Close fontSize="small" />
          </button>
        </span>
      ))}
    </div>
  ), [removeChip]);

  const Step1 = () => (
    <div className="step-content">
      <div className="form-grid">
        <div className="form-group full-width">
          <label htmlFor="title">Project Title (max 500 characters)</label>
          <input
            id="title"
            ref={titleRef}
            type="text"
            value={formData.title}
            onChange={(e) => handleInputChange(e, 'title')}
            maxLength={500}
            placeholder="Enter a compelling title for your project"
          />
          <span className="char-counter">{formData.title.length}/500</span>
          {errors.title && <span className="error"><ErrorIcon fontSize="small" /> {errors.title}</span>}
        </div>
        <div className="form-group half-width">
          <label htmlFor="domain">Domain/Category</label>
          <select 
            id="domain"
            ref={domainRef} 
            value={formData.domain} 
            onChange={(e) => handleInputChange(e, 'domain')}
          >
            <option value="">Select Domain</option>
            <option value="AI/ML">AI/ML</option>
            <option value="Web Development">Web Development</option>
            <option value="Mobile Apps">Mobile Apps</option>
            <option value="IoT">IoT</option>
            <option value="Data Science">Data Science</option>
            <option value="Cybersecurity">Cybersecurity</option>
          </select>
          {errors.domain && <span className="error"><ErrorIcon fontSize="small" /> {errors.domain}</span>}
        </div>
        <div className="form-group half-width">
          <label htmlFor="keywords">Keywords (press comma or enter to add)</label>
          <input
            id="keywords"
            ref={keywordsRef}
            type="text"
            placeholder="e.g., AI, machine learning, Python"
            onKeyDown={(e) => handleChipsInput(e, 'keywords')}
          />
          {renderChips(formData.keywords, 'keywords')}
          {errors.keywords && <span className="error"><ErrorIcon fontSize="small" /> {errors.keywords}</span>}
        </div>
      </div>
    </div>
  );

  const Step2 = () => (
    <div className="step-content">
      <div className="form-grid">
        <div className="form-group full-width">
          <label>Problem Statement</label>
          <div ref={problemRef}>
            <ReactQuill
              theme="snow"
              value={formData.problemStatement}
              onChange={(value) => handleQuillChange(value, 'problemStatement')}
              onFocus={() => handleQuillFocus(problemRef, 'problemStatement')}
              placeholder="Describe the problem your project addresses in detail..."
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, false] }],
                  ['bold', 'italic', 'underline'],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                  ['link'],
                  ['clean']
                ]
              }}
            />
          </div>
          <span className="char-counter">{getTextLength(formData.problemStatement)}/∞ (min 100)</span>
          {errors.problemStatement && <span className="error"><ErrorIcon fontSize="small" /> {errors.problemStatement}</span>}
        </div>
        <div className="form-group full-width">
          <label>Objectives</label>
          <div ref={objectivesRef}>
            <ReactQuill
              theme="snow"
              value={formData.objectives}
              onChange={(value) => handleQuillChange(value, 'objectives')}
              onFocus={() => handleQuillFocus(objectivesRef, 'objectives')}
              placeholder="List the key objectives of your project..."
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, false] }],
                  ['bold', 'italic', 'underline'],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                  ['link'],
                  ['clean']
                ]
              }}
            />
          </div>
          <span className="char-counter">{getTextLength(formData.objectives)}/∞ (min 50)</span>
          {errors.objectives && <span className="error"><ErrorIcon fontSize="small" /> {errors.objectives}</span>}
        </div>
      </div>
    </div>
  );

  const Step3 = () => (
    <div className="step-content">
      <div className="form-grid">
        <div className="form-group full-width">
          <label>Methodology</label>
          <div ref={methodologyRef}>
            <ReactQuill
              theme="snow"
              value={formData.methodology}
              onChange={(value) => handleQuillChange(value, 'methodology')}
              onFocus={() => handleQuillFocus(methodologyRef, 'methodology')}
              placeholder="Outline your proposed methodology and approach..."
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, false] }],
                  ['bold', 'italic', 'underline'],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                  ['link'],
                  ['clean']
                ]
              }}
            />
          </div>
          <span className="char-counter">{getTextLength(formData.methodology)}/∞ (min 100)</span>
          {errors.methodology && <span className="error"><ErrorIcon fontSize="small" /> {errors.methodology}</span>}
        </div>
        <div className="form-group half-width">
          <label>Expected Outcomes</label>
          <div ref={outcomesRef}>
            <ReactQuill
              theme="snow"
              value={formData.expectedOutcomes}
              onChange={(value) => handleQuillChange(value, 'expectedOutcomes')}
              onFocus={() => handleQuillFocus(outcomesRef, 'expectedOutcomes')}
              placeholder="Describe the anticipated results and impacts..."
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, false] }],
                  ['bold', 'italic', 'underline'],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                  ['link'],
                  ['clean']
                ]
              }}
            />
          </div>
          <span className="char-counter">{getTextLength(formData.expectedOutcomes)}/∞</span>
          {errors.expectedOutcomes && <span className="error"><ErrorIcon fontSize="small" /> {errors.expectedOutcomes}</span>}
        </div>
        <div className="form-group half-width">
          <label htmlFor="technologies">Technologies (press comma or enter to add)</label>
          <input
            id="technologies"
            ref={technologiesRef}
            type="text"
            placeholder="e.g., React, Node.js, MongoDB"
            onKeyDown={(e) => handleChipsInput(e, 'technologies')}
          />
          {renderChips(formData.technologies, 'technologies')}
          {errors.technologies && <span className="error"><ErrorIcon fontSize="small" /> {errors.technologies}</span>}
        </div>
      </div>
    </div>
  );

  const Step4 = () => (
    <div className="step-content">
      <div className="form-grid">
        <div className="form-group full-width">
          <label>Upload Proposal PDF (Drag & Drop or Click)</label>
          <div
            className={`upload-area ${uploadedFile ? 'uploaded' : ''}`}
            onDrop={handleFileDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          >
            {uploadedFile ? (
              <div className="uploaded-file">
                <Description />
                <span>{uploadedFile.name} ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                <iframe
                  src={URL.createObjectURL(uploadedFile)}
                  title="PDF Preview"
                  className="pdf-preview"
                  width="100%"
                  height="200"
                />
                <button type="button" onClick={(e) => { e.stopPropagation(); setUploadedFile(null); }} aria-label="Remove file">
                  <Close />
                </button>
              </div>
            ) : (
              <>
                <Upload />
                <p>Drag & drop your PDF here or click to browse (max 10MB, PDF only)</p>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept=".pdf" 
                  onChange={handleFileSelect} 
                  style={{ display: 'none' }} 
                />
              </>
            )}
          </div>
          {errors.uploadedFile && <span className="error"><ErrorIcon fontSize="small" /> {errors.uploadedFile}</span>}
        </div>
        <div className="form-group full-width">
          <div className="review-summary widget-card">
            <div className="card-header">
              <Description className="card-icon" />
              <h3>Final Review Summary</h3>
            </div>
            <div className="summary-grid">
              <p><strong>Title:</strong> {formData.title || 'Not set'}</p>
              <p><strong>Domain:</strong> {formData.domain || 'Not set'}</p>
              <p><strong>Keywords:</strong> {formData.keywords.join(', ') || 'Not set'}</p>
              <p><strong>Problem Statement:</strong> {getPlainText(formData.problemStatement).substring(0, 100)}...</p>
              <p><strong>Objectives:</strong> {getPlainText(formData.objectives).substring(0, 100)}...</p>
              <p><strong>Methodology:</strong> {getPlainText(formData.methodology).substring(0, 100)}...</p>
              <p><strong>Expected Outcomes:</strong> {getPlainText(formData.expectedOutcomes).substring(0, 100)}...</p>
              <p><strong>Technologies:</strong> {formData.technologies.join(', ') || 'Not set'}</p>
              <p><strong>PDF:</strong> {uploadedFile ? uploadedFile.name : 'Not uploaded'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const getCurrentStepComponent = () => {
    switch (currentStep) {
      case 1: return <Step1 />;
      case 2: return <Step2 />;
      case 3: return <Step3 />;
      case 4: return <Step4 />;
      default: return null;
    }
  };

  if (successMessage) {
    return (
      <div className="success-container">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <CheckCircle className="success-icon" />
          <h2>{successMessage}</h2>
          <motion.button 
            className="nav-btn submit" 
            onClick={() => navigate('/student/dashboard')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Back to Dashboard
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="proposal-submit">
      {/* Enhanced Professional Header: User on left, Branding on right */}
      <header className="proposal-header widget-card">
        <div className="welcome-section">
          <Person className="header-icon" />
          <div>
            <p className="welcome-text">Welcome back,</p>
            <span className="user-name">{user.name}</span>
          </div>
        </div>
        <div className="header-branding">
          <img src={universityLogo} alt="University Logo" className="header-logo" />
          <div className="branding-text">
            <h1>Final Year Project Proposal Submission</h1>
            <p className="subtitle">Streamline your FYP submission with our guided multi-step process. Ensure all requirements are met before final approval.</p>
          </div>
        </div>
      </header>

      {/* Enhanced Progress Indicator with Step Markers */}
      <div className="progress-indicator widget-card">
        <div className="step-markers">
          {[1, 2, 3, 4].map((step) => (
            <motion.div
              key={step}
              className={`step-marker ${currentStep === step ? 'active' : ''} ${completedSteps.has(step) ? 'completed' : ''}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: step * 0.1 }}
            >
              {completedSteps.has(step) ? <CheckCircle fontSize="small" /> : step}
            </motion.div>
          ))}
        </div>
        <div className="progress-bar">
          <motion.div 
            className="progress-fill" 
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep - 1) / 4) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        <span className="progress-text">Step {currentStep} of 4</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="step-container widget-card"
        >
          {getCurrentStepComponent()}
        </motion.div>
      </AnimatePresence>

      <div className="navigation">
        {currentStep > 1 && (
          <motion.button
            className="nav-btn prev"
            onClick={prevStep}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowBack /> Previous
          </motion.button>
        )}
        <motion.button
          className="nav-btn save-draft"
          onClick={saveDraft}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Save /> Save Draft
        </motion.button>
        {currentStep < 4 ? (
          <motion.button
            className="nav-btn next"
            onClick={nextStep}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Next <ArrowForward />
          </motion.button>
        ) : (
          <motion.button
            className="nav-btn submit"
            onClick={() => setShowConfirmation(true)}
            disabled={isSubmitting}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Proposal'}
          </motion.button>
        )}
      </div>

      {showConfirmation && (
        <div className="modal-overlay">
          <motion.div
            className="confirmation-modal widget-card"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Warning className="modal-icon" />
            <h3>Confirm Submission</h3>
            <p>Are you sure you want to submit your proposal? This action cannot be undone.</p>
            <div className="modal-actions">
              <motion.button 
                className="nav-btn prev" 
                onClick={() => setShowConfirmation(false)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
              <motion.button 
                className="nav-btn submit" 
                onClick={submitProposal} 
                disabled={isSubmitting}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isSubmitting ? 'Submitting...' : 'Confirm Submit'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ProposalSubmit;