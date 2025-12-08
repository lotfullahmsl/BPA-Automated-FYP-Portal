import {
  AccessTime, ArrowBack, ArrowForward,
  BarChart,
  Book,
  CheckCircle,
  Close,
  CloudUpload,
  CloudUploadOutlined,
  Dashboard, Description, Event,
  Logout,
  Menu,
  Notifications,
  PersonOutline,
  Save, Send,
  Settings
} from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../../assets/university-logo.png';
import proposalService from '../../services/proposalService';
import './ProposalSubmit.css';

const ProposalSubmit = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    domain: '',
    keywords: [],
    problemStatement: '',
    objectives: '',
    methodology: '',
    expectedOutcomes: '',
    technologies: [],
  });

  const [errors, setErrors] = useState({});
  const [keywordInput, setKeywordInput] = useState('');
  const [techInput, setTechInput] = useState('');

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

  // Auto-save draft every 30 seconds (as per SRS requirement)
  useEffect(() => {
    const autoSaveInterval = setInterval(async () => {
      // Only auto-save if there's meaningful content
      if (formData.title && formData.problemStatement) {
        try {
          const proposalData = {
            title: formData.title,
            problem_statement: formData.problemStatement,
            objectives: formData.objectives,
            methodology: formData.methodology,
            expected_outcomes: formData.expectedOutcomes,
            domain: formData.domain
            // Note: keywords and technologies not in database schema
          };

          await proposalService.saveProposal(proposalData, 'draft');
          console.log('Auto-saved draft at', new Date().toLocaleTimeString());
        } catch (error) {
          console.error('Auto-save failed:', error);
        }
      }
    }, 30000); // 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [formData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const addKeyword = () => {
    if (keywordInput.trim() && formData.keywords.length < 10) {
      setFormData({ ...formData, keywords: [...formData.keywords, keywordInput.trim()] });
      setKeywordInput('');
    }
  };

  const removeKeyword = (index) => {
    setFormData({ ...formData, keywords: formData.keywords.filter((_, i) => i !== index) });
  };

  const addTechnology = () => {
    if (techInput.trim() && formData.technologies.length < 15) {
      setFormData({ ...formData, technologies: [...formData.technologies, techInput.trim()] });
      setTechInput('');
    }
  };

  const removeTechnology = (index) => {
    setFormData({ ...formData, technologies: formData.technologies.filter((_, i) => i !== index) });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setErrors({ ...errors, file: 'Only PDF files are allowed' });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrors({ ...errors, file: 'File size must be less than 10MB' });
        return;
      }
      setUploadedFile(file);
      setErrors({ ...errors, file: '' });
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.title || formData.title.length < 10) {
        newErrors.title = 'Title must be at least 10 characters';
      }
      if (formData.title.length > 500) {
        newErrors.title = 'Title must not exceed 500 characters';
      }
      if (!formData.domain) {
        newErrors.domain = 'Please select a domain';
      }
    }

    if (step === 2) {
      if (!formData.problemStatement || formData.problemStatement.length < 100) {
        newErrors.problemStatement = 'Problem statement must be at least 100 characters';
      }
      if (!formData.objectives || formData.objectives.length < 50) {
        newErrors.objectives = 'Objectives must be at least 50 characters';
      }
    }

    if (step === 3) {
      if (!formData.methodology || formData.methodology.length < 100) {
        newErrors.methodology = 'Methodology must be at least 100 characters';
      }
    }

    if (step === 4) {
      if (!uploadedFile) {
        newErrors.file = 'Please upload a PDF document';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSaveDraft = async () => {
    try {
      // Prepare proposal data
      const proposalData = {
        title: formData.title,
        problem_statement: formData.problemStatement,
        objectives: formData.objectives,
        methodology: formData.methodology,
        expected_outcomes: formData.expectedOutcomes,
        domain: formData.domain,
        keywords: formData.keywords,
        technologies: formData.technologies
      };

      // Save as draft
      const response = await proposalService.saveProposal(proposalData, 'draft');

      if (response.success) {
        alert('Draft saved successfully!');
      } else {
        console.error('Save draft failed:', response);
        alert(response.error || 'Failed to save draft');
      }
    } catch (error) {
      console.error('Save draft error:', error);
      console.error('Error response:', error.response?.data);

      // Get detailed error message
      let errorMessage = 'Failed to save draft. Please try again.';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      console.error('Final error message:', errorMessage);
      alert(errorMessage);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;

    setIsSubmitting(true);
    try {
      // Step 1: Upload PDF document
      const uploadResponse = await proposalService.uploadDocument(
        uploadedFile,
        'proposal',
        user.group_id
      );

      if (!uploadResponse.success) {
        throw new Error('Document upload failed');
      }

      // Step 2: Submit proposal (document is already linked via group_id)
      const proposalData = {
        title: formData.title,
        problem_statement: formData.problemStatement,
        objectives: formData.objectives,
        methodology: formData.methodology,
        expected_outcomes: formData.expectedOutcomes,
        domain: formData.domain
        // Note: keywords and technologies not in database schema
      };

      const submitResponse = await proposalService.saveProposal(proposalData, 'submitted');

      if (submitResponse.success) {
        alert('Proposal submitted successfully! Plagiarism check is in progress.');
        navigate('/student/proposal/status');
      } else {
        throw new Error(submitResponse.error || 'Submission failed');
      }
    } catch (error) {
      console.error('Submit error:', error);
      console.error('Error response:', error.response?.data);

      // Get detailed error message
      let errorMessage = 'Failed to submit proposal. Please try again.';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      console.error('Final error message:', errorMessage);
      alert(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const domains = [
    'Artificial Intelligence',
    'Machine Learning',
    'Web Development',
    'Mobile Development',
    'Cyber Security',
    'Data Science',
    'Cloud Computing',
    'IoT',
    'Blockchain',
    'Game Development'
  ];

  return (
    <div className="proposal-submit-page">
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
          <button className="nav-item active" onClick={() => navigate('/student/proposal/submit')}>
            <CloudUpload /> <span>Submit Proposal</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/proposal/status')}>
            <Description /> <span>Proposal Status</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/logbook')}>
            <Book /> <span>Logbook</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/defense')}>
            <Event /> <span>Defense</span>
          </button>
          <button className="nav-item" onClick={() => navigate('/student/documents')}>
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
      <main className="proposal-main">
        <div className="proposal-header">
          <h2>Submit FYP Proposal</h2>
          <p>Complete all steps to submit your Final Year Project proposal</p>
        </div>

        {/* Progress Indicator */}
        <div className="progress-indicator">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className={`progress-step ${currentStep >= step ? 'active' : ''} ${currentStep > step ? 'completed' : ''}`}>
              <div className="step-circle">
                {currentStep > step ? <CheckCircle /> : step}
              </div>
              <span className="step-label">
                {step === 1 && 'Project Info'}
                {step === 2 && 'Problem & Objectives'}
                {step === 3 && 'Methodology'}
                {step === 4 && 'Document Upload'}
              </span>
            </div>
          ))}
        </div>

        {/* Form Steps */}
        <div className="form-container">
          <AnimatePresence mode="wait">
            {/* Step 1: Project Information */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                className="form-step"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                <h3>Step 1: Project Information</h3>

                <div className="form-group">
                  <label>Project Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter your project title (10-500 characters)"
                    maxLength={500}
                  />
                  <div className="char-counter">{formData.title.length}/500</div>
                  {errors.title && <span className="error-text">{errors.title}</span>}
                </div>

                <div className="form-group">
                  <label>Domain/Category *</label>
                  <select name="domain" value={formData.domain} onChange={handleChange}>
                    <option value="">Select a domain</option>
                    {domains.map((domain) => (
                      <option key={domain} value={domain}>{domain}</option>
                    ))}
                  </select>
                  {errors.domain && <span className="error-text">{errors.domain}</span>}
                </div>

                <div className="form-group">
                  <label>Keywords (Optional)</label>
                  <div className="chips-input">
                    <div className="chips-container">
                      {formData.keywords.map((keyword, index) => (
                        <span key={index} className="chip">
                          {keyword}
                          <Close onClick={() => removeKeyword(index)} />
                        </span>
                      ))}
                    </div>
                    <div className="chip-input-row">
                      <input
                        type="text"
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                        placeholder="Type keyword and press Enter"
                      />
                      <button type="button" onClick={addKeyword} className="btn-add-chip">Add</button>
                    </div>
                  </div>
                  <small>Maximum 10 keywords</small>
                </div>
              </motion.div>
            )}

            {/* Step 2: Problem & Objectives */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                className="form-step"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                <h3>Step 2: Problem Statement & Objectives</h3>

                <div className="form-group">
                  <label>Problem Statement *</label>
                  <textarea
                    name="problemStatement"
                    value={formData.problemStatement}
                    onChange={handleChange}
                    placeholder="Describe the problem your project aims to solve (minimum 100 characters)"
                    rows={6}
                  />
                  <div className="char-counter">{formData.problemStatement.length} characters</div>
                  {errors.problemStatement && <span className="error-text">{errors.problemStatement}</span>}
                </div>

                <div className="form-group">
                  <label>Objectives *</label>
                  <textarea
                    name="objectives"
                    value={formData.objectives}
                    onChange={handleChange}
                    placeholder="List the main objectives of your project (minimum 50 characters)"
                    rows={5}
                  />
                  <div className="char-counter">{formData.objectives.length} characters</div>
                  {errors.objectives && <span className="error-text">{errors.objectives}</span>}
                </div>
              </motion.div>
            )}

            {/* Step 3: Methodology */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                className="form-step"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                <h3>Step 3: Methodology & Expected Outcomes</h3>

                <div className="form-group">
                  <label>Methodology *</label>
                  <textarea
                    name="methodology"
                    value={formData.methodology}
                    onChange={handleChange}
                    placeholder="Describe your project methodology and approach (minimum 100 characters)"
                    rows={6}
                  />
                  <div className="char-counter">{formData.methodology.length} characters</div>
                  {errors.methodology && <span className="error-text">{errors.methodology}</span>}
                </div>

                <div className="form-group">
                  <label>Expected Outcomes (Optional)</label>
                  <textarea
                    name="expectedOutcomes"
                    value={formData.expectedOutcomes}
                    onChange={handleChange}
                    placeholder="Describe the expected outcomes and deliverables"
                    rows={4}
                  />
                </div>

                <div className="form-group">
                  <label>Technologies to be Used (Optional)</label>
                  <div className="chips-input">
                    <div className="chips-container">
                      {formData.technologies.map((tech, index) => (
                        <span key={index} className="chip">
                          {tech}
                          <Close onClick={() => removeTechnology(index)} />
                        </span>
                      ))}
                    </div>
                    <div className="chip-input-row">
                      <input
                        type="text"
                        value={techInput}
                        onChange={(e) => setTechInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTechnology())}
                        placeholder="Type technology and press Enter"
                      />
                      <button type="button" onClick={addTechnology} className="btn-add-chip">Add</button>
                    </div>
                  </div>
                  <small>Maximum 15 technologies</small>
                </div>
              </motion.div>
            )}

            {/* Step 4: Document Upload */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                className="form-step"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
              >
                <h3>Step 4: Document Upload & Review</h3>

                <div className="form-group">
                  <label>Upload Proposal Document (PDF) *</label>
                  <div className="file-upload-area">
                    <input
                      type="file"
                      id="file-upload"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="file-upload" className="file-upload-label">
                      <CloudUploadOutlined className="upload-icon" />
                      <p>Drag & drop your PDF here or click to browse</p>
                      <small>PDF only, maximum 10MB</small>
                    </label>
                  </div>
                  {uploadedFile && (
                    <div className="uploaded-file">
                      <Description />
                      <span>{uploadedFile.name}</span>
                      <span className="file-size">({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  )}
                  {errors.file && <span className="error-text">{errors.file}</span>}
                </div>

                <div className="review-summary">
                  <h4>Proposal Summary</h4>
                  <div className="summary-item">
                    <strong>Title:</strong> {formData.title}
                  </div>
                  <div className="summary-item">
                    <strong>Domain:</strong> {formData.domain}
                  </div>
                  <div className="summary-item">
                    <strong>Keywords:</strong> {formData.keywords.join(', ') || 'None'}
                  </div>
                  <div className="summary-item">
                    <strong>Technologies:</strong> {formData.technologies.join(', ') || 'None'}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="form-actions">
            <div className="left-actions">
              {currentStep > 1 && (
                <button className="btn-secondary" onClick={handlePrevious}>
                  <ArrowBack /> Previous
                </button>
              )}
            </div>

            <div className="right-actions">
              <button className="btn-draft" onClick={handleSaveDraft}>
                <Save /> Save Draft
              </button>

              {currentStep < 4 ? (
                <button className="btn-primary" onClick={handleNext}>
                  Next <ArrowForward />
                </button>
              ) : (
                <button
                  className="btn-submit"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : <><Send /> Submit Proposal</>}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProposalSubmit;
