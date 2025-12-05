import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Visibility, VisibilityOff, Email as EmailIcon, Lock as LockIcon, Person as PersonIcon, School as SchoolIcon, Work as WorkIcon, Gavel as GavelIcon } from '@mui/icons-material';
import './Register.css';

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [regNumber, setRegNumber] = useState('');
  const [empId, setEmpId] = useState('');
  const [evaluatorId, setEvaluatorId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPreLoading, setIsPreLoading] = useState(true);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@university\.edu$/.test(email);

  const calculatePasswordStrength = (pass) => {
    let strength = 0;
    if (pass.length >= 8) strength += 1;
    if (/[A-Z]/.test(pass)) strength += 1;
    if (/[0-9]/.test(pass)) strength += 1;
    if (/[!@#$%^&*]/.test(pass)) strength += 1;
    setPasswordStrength(strength);
  };

  useEffect(() => {
    calculatePasswordStrength(password);
  }, [password]);

  useEffect(() => {
    const timer = setTimeout(() => setIsPreLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      setError('All fields are required.');
      setIsLoading(false);
      return;
    }
    if (!validateEmail(email)) {
      setError('Please use a valid university email (e.g., user@university.edu).');
      setIsLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setIsLoading(false);
      return;
    }
    if (passwordStrength < 3) {
      setError('Password must be strong (at least 8 chars, uppercase, number, special char).');
      setIsLoading(false);
      return;
    }
    if (role === 'STUDENT' && !regNumber) {
      setError('Registration Number is required for students.');
      setIsLoading(false);
      return;
    }
    if (role === 'FACULTY' && !empId) {
      setError('Employee ID is required for faculty.');
      setIsLoading(false);
      return;
    }
    if (role === 'EXTERNAL_EVALUATOR' && !evaluatorId) {
      setError('Evaluator ID is required for external evaluators.');
      setIsLoading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 6000)); // Increased to 6 seconds for longer loader
      const mockResponse = {
        token: 'mock-jwt-token',
        user: { id: 1, role: role, name: `${firstName} ${lastName}` }
      };

      localStorage.setItem('token', mockResponse.token);
      localStorage.setItem('user', JSON.stringify(mockResponse.user));

      let rolePath;
      if (role === 'STUDENT') rolePath = '/student/dashboard';
      else if (role === 'FACULTY') rolePath = '/faculty/dashboard';
      else if (role === 'EXTERNAL_EVALUATOR') rolePath = '/panel/dashboard';
      else rolePath = '/dashboard';

      navigate(rolePath);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const shouldReduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.3 } }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 12 } }
  };

  const preLoaderVariants = { hidden: { opacity: 1 }, visible: { opacity: 0, transition: { duration: 0.5 } } };
  const loaderVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.3 } } };
  const pulseVariants = { animate: { scale: [1, 1.08, 1], transition: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } } };
  const orbitVariants = { animate: { rotate: 360, transition: { duration: 3, ease: 'linear', repeat: Infinity } } };

  const getPasswordStrengthColor = () => {
    if (passwordStrength < 2) return '#EF4444';
    if (passwordStrength < 3) return '#F59E0B';
    if (passwordStrength < 4) return '#10B981';
    return '#059669';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength < 2) return 'Weak';
    if (passwordStrength < 3) return 'Fair';
    if (passwordStrength < 4) return 'Good';
    return 'Strong';
  };

  if (isPreLoading) {
    return (
      <motion.div className="pre-loader-overlay" variants={preLoaderVariants} initial="hidden" animate="visible">
        <motion.div className="pre-loader-content" variants={pulseVariants}>
          <motion.div className="pre-loader-logo">BPA</motion.div>
          <motion.div className="pre-loader-text">University Project Portal</motion.div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div className="register-container">
      <AnimatePresence mode="wait">
        {!isLoading ? (
          <motion.div key="form" className="register-wrapper" variants={containerVariants} initial="hidden" animate="visible" exit={{ opacity: 0 }}>
            {/* Left Panel: Enhanced Uniqueness with Floating Elements */}
            <motion.div className="left-panel" variants={itemVariants}>
              <div className="floating-elements">
                <motion.div className="float-dot dot-1" animate={{ y: [0, -10, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 3, repeat: Infinity }} />
                <motion.div className="float-dot dot-2" animate={{ y: [0, 10, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 4, repeat: Infinity, delay: 1 }} />
              </div>
              <div className="logo-container">
                <img src="./src/assets/university-logo.png" alt="University Logo" className="university-logo" />
              </div>
              <div className="left-content">
                <h2 className="panel-title">Join Our Community</h2>
                <p className="panel-subtitle">Start Your Journey</p>
                <p className="panel-description">
                  With BPA Portal
                  <br />
                  Collaborate on projects, track progress, and unlock your potential.
                </p>
              </div>
              <div className="panel-footer">
                <span className="copyright">© 2025 University. All rights reserved.</span>
              </div>
            </motion.div>

            {/* Right Panel: Register Form */}
            <motion.form className="right-panel" onSubmit={handleSubmit} variants={itemVariants}>
              <div className="form-header">
                <h2 className="form-title">Create Your Account</h2>
              </div>

              <div className="name-group">
                <div className="form-group">
                  <label htmlFor="firstName" className="form-label">First Name</label>
                  <div className="input-wrapper">
                    <PersonIcon className="input-icon" />
                    <motion.input
                      type="text"
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter your first name"
                      className={error && !firstName ? 'error' : ''}
                      disabled={isLoading}
                      required
                      initial={{ scale: 1 }}
                      whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                      whileFocus={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="lastName" className="form-label">Last Name</label>
                  <div className="input-wrapper">
                    <PersonIcon className="input-icon" />
                    <motion.input
                      type="text"
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter your last name"
                      className={error && !lastName ? 'error' : ''}
                      disabled={isLoading}
                      required
                      initial={{ scale: 1 }}
                      whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                      whileFocus={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">Email Address</label>
                <div className="input-wrapper">
                  <EmailIcon className="input-icon" />
                  <motion.input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@university.edu"
                    className={error && !validateEmail(email) ? 'error' : ''}
                    disabled={isLoading}
                    required
                    initial={{ scale: 1 }}
                    whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">Password</label>
                <div className="input-wrapper">
                  <LockIcon className="input-icon" />
                  <motion.input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    disabled={isLoading}
                    required
                    initial={{ scale: 1 }}
                    whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  />
                  <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)} disabled={isLoading}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
                <div className="password-strength">
                  <div className="strength-bar">
                    <motion.div
                      className="strength-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${(passwordStrength / 4) * 100}%` }}
                      style={{ backgroundColor: getPasswordStrengthColor() }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className="strength-text">{getPasswordStrengthText()}</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                <div className="input-wrapper">
                  <LockIcon className="input-icon" />
                  <motion.input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className={error && password !== confirmPassword ? 'error' : ''}
                    disabled={isLoading}
                    required
                    initial={{ scale: 1 }}
                    whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  />
                  <button type="button" className="toggle-password" onClick={() => setShowConfirmPassword(!showConfirmPassword)} disabled={isLoading}>
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="role" className="form-label">Role</label>
                <div className="select-wrapper">
                  <motion.select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={isLoading}
                    className="role-select"
                    initial={{ scale: 1 }}
                    whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                    whileFocus={{ scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty</option>
                    <option value="EXTERNAL_EVALUATOR">External Evaluator</option>
                  </motion.select>
                </div>
              </div>

              <AnimatePresence>
                {role === 'STUDENT' && (
                  <motion.div className="form-group" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}>
                    <label htmlFor="regNumber" className="form-label">Registration Number</label>
                    <div className="input-wrapper">
                      <SchoolIcon className="input-icon" />
                      <motion.input
                        type="text"
                        id="regNumber"
                        value={regNumber}
                        onChange={(e) => setRegNumber(e.target.value)}
                        placeholder="e.g., REG2023001"
                        className={error && !regNumber ? 'error' : ''}
                        disabled={isLoading}
                        required
                        initial={{ scale: 1 }}
                        whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      />
                    </div>
                  </motion.div>
                )}
                {role === 'FACULTY' && (
                  <motion.div className="form-group" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}>
                    <label htmlFor="empId" className="form-label">Employee ID</label>
                    <div className="input-wrapper">
                      <WorkIcon className="input-icon" />
                      <motion.input
                        type="text"
                        id="empId"
                        value={empId}
                        onChange={(e) => setEmpId(e.target.value)}
                        placeholder="e.g., EMP001"
                        className={error && !empId ? 'error' : ''}
                        disabled={isLoading}
                        required
                        initial={{ scale: 1 }}
                        whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      />
                    </div>
                  </motion.div>
                )}
                {role === 'EXTERNAL_EVALUATOR' && (
                  <motion.div className="form-group" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}>
                    <label htmlFor="evaluatorId" className="form-label">Evaluator ID</label>
                    <div className="input-wrapper">
                      <GavelIcon className="input-icon" />
                      <motion.input
                        type="text"
                        id="evaluatorId"
                        value={evaluatorId}
                        onChange={(e) => setEvaluatorId(e.target.value)}
                        placeholder="e.g., EVAL2025001"
                        className={error && !evaluatorId ? 'error' : ''}
                        disabled={isLoading}
                        required
                        initial={{ scale: 1 }}
                        whileHover={{ scale: shouldReduceMotion() ? 1 : 1.02 }}
                        whileFocus={{ scale: 1.02 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <motion.div className="error-message" role="alert" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                  {error}
                </motion.div>
              )}

              <motion.button type="submit" className="register-button" disabled={isLoading} initial={{ scale: 1 }} whileHover={{ scale: shouldReduceMotion() ? 1 : 1.05 }} whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                {isLoading ? (
                  <span className="spinner">
                    <motion.div className="button-spinner" variants={pulseVariants} aria-hidden="true" />
                    Creating Account...
                  </span>
                ) : (
                  'Register'
                )}
              </motion.button>

              <div className="links">
                <Link to="/login" className="login-link">Already have an account? Sign In</Link>
              </div>
            </motion.form>
          </motion.div>
        ) : (
          <motion.div key="loader" className="loader-overlay" variants={loaderVariants} initial="hidden" animate="visible">
            <motion.div className="loader-content" variants={pulseVariants}>
              <motion.div className="loader-ring" variants={pulseVariants} />
              <motion.div className="loader-orbit" variants={orbitVariants} style={{ originX: 0.5, originY: 0.5 }}>
                <motion.div className="orbit-dot dot-a" style={{ x: 40 }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
                <motion.div className="orbit-dot dot-b" style={{ x: -40, y: 40 }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }} />
                <motion.div className="orbit-dot dot-c" style={{ x: -40, y: -40 }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.5, repeat: Infinity, delay: 1 }} />
              </motion.div>
              <motion.div className="loader-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                Processing Registration...
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Register;