import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Visibility, VisibilityOff, Email as EmailIcon, Lock as LockIcon } from '@mui/icons-material';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isPreLoading, setIsPreLoading] = useState(true);
  const navigate = useNavigate();

  // Hardcoded credentials for different roles (kept for flexibility, but always redirect to student dashboard)
  const credentials = {
    STUDENT: { email: 'student@university.edu', password: 'studentpass' },
    SUPERVISOR: { email: 'supervisor@university.edu', password: 'supervpass' },
    COORDINATOR: { email: 'coordinator@university.edu', password: 'coordpass' },
    PANEL: { email: 'panel@university.edu', password: 'panelpass' },
    FACULTY: { email: 'faculty@university.edu', password: 'facultypass' }
  };

  const validateEmail = (email) => /^[^\s@]+@university\.edu$/.test(email);

  useEffect(() => {
    const timer = setTimeout(() => setIsPreLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!email || !password) {
      setError('Email and password are required.');
      setIsLoading(false);
      return;
    }
    if (!validateEmail(email)) {
      setError('Please use a valid university email (e.g., user@university.edu).');
      setIsLoading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Check against hardcoded credentials
      let matchedRole = null;
      for (const [role, cred] of Object.entries(credentials)) {
        if (email === cred.email && password === cred.password) {
          matchedRole = role;
          break;
        }
      }
      
      if (!matchedRole) throw new Error('Invalid credentials.');

      const mockResponse = {
        token: 'mock-jwt-token',
        user: { id: 1, role: matchedRole, name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1) + ' User' }
      };

      localStorage.setItem('token', mockResponse.token);
      if (rememberMe) localStorage.setItem('rememberMe', 'true');

      // Redirect based on role
      let redirectPath;
      switch (matchedRole) {
        case 'STUDENT':
          redirectPath = '/student/dashboard';
          break;
        case 'SUPERVISOR':
          redirectPath = '/supervisor/dashboard';
          break;
        case 'COORDINATOR':
          redirectPath = '/coordinator/dashboard';
          break;
        case 'PANEL':
          redirectPath = '/panel/dashboard';
          break;
        case 'FACULTY':
          redirectPath = '/faculty/dashboard';
          break;
        default:
          redirectPath = '/student/dashboard';
      }
      navigate(redirectPath);
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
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
  const orbitVariants = { animate: { rotate: 360, transition: { duration: 2, ease: 'linear', repeat: Infinity } } };
  const pulseVariants = { animate: { scale: [1, 1.08, 1], transition: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } } };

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
    <div className="login-container">
      <AnimatePresence mode="wait">
        {!isLoading ? (
          <motion.div key="form" className="login-wrapper" variants={containerVariants} initial="hidden" animate="visible" exit={{ opacity: 0 }}>
            {/* Left Panel: Blue Background with Logo Only */}
            <motion.div className="left-panel" variants={itemVariants}>
              <div className="logo-container">
                <img src="./src/assets/university-logo.png" alt="University Logo" className="university-logo" />
              </div>
              <div className="left-content">
                <h2 className="panel-title">Let's Grow Up</h2>
                <p className="panel-subtitle">Your Future</p>
                <p className="panel-description">
                  With BPA Portal
                  <br />
                  Track your FYP progress, discover new skills, or find ideas to change your career.
                </p>
              </div>
              <div className="panel-footer">
                <span className="copyright">© 2025 University. All rights reserved.</span>
              </div>
            </motion.div>

            {/* Right Panel: White Form Container */}
            <motion.form className="right-panel" onSubmit={handleSubmit} variants={itemVariants}>
              <div className="form-header">
                <h2 className="form-title">Sign in to your account</h2>
              </div>
              
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email address</label>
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
                    placeholder="Enter your secure password"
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
              </div>

              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} disabled={isLoading} />
                  <span>Keep me logged in</span>
                </label>
              </div>

              {error && (
                <motion.div className="error-message" role="alert" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                  {error}
                </motion.div>
              )}

              <motion.button type="submit" className="login-button" disabled={isLoading} initial={{ scale: 1 }} whileHover={{ scale: shouldReduceMotion() ? 1 : 1.05 }} whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                {isLoading ? (
                  <span className="spinner">
                    <motion.div className="button-spinner" variants={pulseVariants} aria-hidden="true" />
                    Authenticating...
                  </span>
                ) : (
                  'Sign In'
                )}
              </motion.button>

              <div className="links">
                <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
                <Link to="/register" className="register-link">New User? Register Here</Link>
              </div>
            </motion.form>
          </motion.div>
        ) : (
          <motion.div key="loader" className="loader-overlay" variants={loaderVariants} initial="hidden" animate="visible">
            <motion.div className="loader-content" variants={pulseVariants}>
              <motion.div className="loader-ring" variants={pulseVariants} />
              <motion.div className="loader-orbit" variants={orbitVariants} style={{ originX: 0.5, originY: 0.5 }}>
                <motion.div className="orbit-dot" style={{ x: 40 }} />
                <motion.div className="orbit-dot" style={{ x: -40, y: 40 }} />
                <motion.div className="orbit-dot" style={{ x: -40, y: -40 }} />
              </motion.div>
              <motion.div className="loader-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                Verifying Access...
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Login; 