import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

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
      setError('Please use a valid email address.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await authService.login(email, password);
      console.log('Login response:', response);

      if (response.success) {
        if (rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }

        const redirectPaths = {
          student: '/student/dashboard',
          supervisor: '/supervisor/dashboard',
          coordinator: '/coordinator/dashboard',
          panel_member: '/panel/dashboard',
          admin: '/coordinator/dashboard',
        };

        const userRole = response.user?.role;
        console.log('User role:', userRole);
        console.log('User group_id:', response.user?.group_id);

        // Verify token is stored
        const storedToken = localStorage.getItem('token');
        console.log('Token in localStorage:', storedToken ? 'EXISTS' : 'MISSING');

        const redirectPath = redirectPaths[userRole] || '/student/dashboard';
        console.log('Redirecting to:', redirectPath);

        // Small delay to ensure localStorage is written
        setTimeout(() => {
          navigate(redirectPath);
        }, 100);
      } else {
        setIsLoading(false);
        setError(response.error || 'Invalid email or password.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setIsLoading(false);

      // Extract error message from response if available
      const errorMessage = err.response?.data?.error ||
        err.response?.data?.message ||
        'Login failed. Please check your credentials and try again.';
      setError(errorMessage);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Panel - Cyan/Blue */}
        <div className="auth-left-panel">
          <div className="left-content">
            <h1 className="brand-name">BAHRIA UNIVERSITY</h1>
            <h2 className="welcome-title">Welcome to FYP Management System</h2>
            <p className="welcome-text">
              Track your Final Year Project progress, collaborate with supervisors,
              and manage all aspects of your FYP journey in one place.
            </p>
            <div className="left-footer">
              <p>© 2025 Bahria University Islamabad</p>
            </div>
          </div>
        </div>

        {/* Right Panel - White */}
        <div className="auth-right-panel">
          <div className="form-container">
            <h2 className="form-title">Login</h2>
            <p className="form-subtitle">
              Welcome! Login to access your FYP dashboard
            </p>

            {error && (
              <div className="error-alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="input-group">
                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    disabled={isLoading}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex="-1"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="remember-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={isLoading}
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? 'LOGGING IN...' : 'LOGIN'}
              </button>

              <div className="form-links">
                <span>New User? <Link to="/register">Signup</Link></span>
                <Link to="/forgot-password">Forgot your password?</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
