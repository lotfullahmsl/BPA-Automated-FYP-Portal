import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { validateCGPA, validateEmail, validatePassword } from '../utils/validators';
import './Register.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    role: 'student',
    registrationNumber: '',
    program: '',
    semester: '',
    cgpa: '',
    employeeId: '',
    designation: '',
    department: '',
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validateEmail(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.errors[0];
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (formData.role === 'student') {
      if (!formData.registrationNumber) {
        newErrors.registrationNumber = 'Registration number is required';
      }
      if (!formData.program) {
        newErrors.program = 'Program is required';
      }
      if (!formData.semester || formData.semester < 1 || formData.semester > 8) {
        newErrors.semester = 'Semester must be between 1 and 8';
      }
      if (!validateCGPA(formData.cgpa)) {
        newErrors.cgpa = 'CGPA must be between 0 and 4.0';
      }
    } else if (['supervisor', 'coordinator', 'panel_member'].includes(formData.role)) {
      if (!formData.employeeId) {
        newErrors.employeeId = 'Employee ID is required';
      }
      if (!formData.designation) {
        newErrors.designation = 'Designation is required';
      }
      if (!formData.department) {
        newErrors.department = 'Department is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const backendData = {
        email: formData.email,
        password: formData.password,
        first_name: formData.firstName,
        last_name: formData.lastName,
        role: formData.role,
      };

      if (formData.role === 'student') {
        backendData.registration_number = formData.registrationNumber;
        backendData.program = formData.program;
        backendData.semester = parseInt(formData.semester);
        backendData.cgpa = parseFloat(formData.cgpa);
      } else if (['supervisor', 'coordinator', 'panel_member'].includes(formData.role)) {
        backendData.employee_id = formData.employeeId;
        backendData.designation = formData.designation;
        backendData.department = formData.department;
      }

      const response = await authService.register(backendData);

      if (response.success) {
        alert('Registration successful! Please login with your credentials.');
        navigate('/login');
      } else {
        setErrors({ submit: response.error || 'Registration failed' });
      }
    } catch (err) {
      console.error('Registration error:', err);
      const errorMsg = err.response?.data?.error || 'Network error. Please try again.';
      setErrors({ submit: errorMsg });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container register-container">
        {/* Left Panel - Cyan/Blue */}
        <div className="auth-left-panel">
          <div className="left-content">
            <h1 className="brand-name">BAHRIA UNIVERSITY</h1>
            <h2 className="welcome-title">Join FYP Management System</h2>
            <p className="welcome-text">
              Create your account to start managing your Final Year Project.
              Collaborate with supervisors and track your progress seamlessly.
            </p>
            <div className="left-footer">
              <p>© 2025 Bahria University Islamabad</p>
            </div>
          </div>
        </div>

        {/* Right Panel - White */}
        <div className="auth-right-panel">
          <div className="form-container">
            <h2 className="form-title">Sign Up</h2>
            <p className="form-subtitle">
              Create your account to get started
            </p>

            {errors.submit && (
              <div className="error-alert">
                {errors.submit}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="role-tabs">
                <button
                  type="button"
                  className={`role-tab ${formData.role === 'student' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, role: 'student' })}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={`role-tab ${formData.role === 'supervisor' ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, role: 'supervisor' })}
                >
                  Faculty
                </button>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    required
                  />
                  {errors.firstName && <span className="error-text">{errors.firstName}</span>}
                </div>

                <div className="input-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last name"
                    required
                  />
                  {errors.lastName && <span className="error-text">{errors.lastName}</span>}
                </div>
              </div>

              <div className="input-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="user@bahria.edu.pk"
                  required
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              {formData.role === 'student' && (
                <>
                  <div className="input-group">
                    <label>Registration Number *</label>
                    <input
                      type="text"
                      name="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={handleChange}
                      placeholder="01-111-191-001"
                      required
                    />
                    {errors.registrationNumber && <span className="error-text">{errors.registrationNumber}</span>}
                  </div>

                  <div className="form-row">
                    <div className="input-group">
                      <label>Program *</label>
                      <select
                        name="program"
                        value={formData.program}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Program</option>
                        <option value="BS Software Engineering">BS Software Engineering</option>
                        <option value="BS Computer Science">BS Computer Science</option>
                        <option value="BS Information Technology">BS Information Technology</option>
                        <option value="BS Cyber Security">BS Cyber Security</option>
                      </select>
                      {errors.program && <span className="error-text">{errors.program}</span>}
                    </div>

                    <div className="input-group">
                      <label>Semester *</label>
                      <input
                        type="number"
                        name="semester"
                        value={formData.semester}
                        onChange={handleChange}
                        min="1"
                        max="8"
                        placeholder="7"
                        required
                      />
                      {errors.semester && <span className="error-text">{errors.semester}</span>}
                    </div>
                  </div>

                  <div className="input-group">
                    <label>CGPA *</label>
                    <input
                      type="number"
                      step="0.01"
                      name="cgpa"
                      value={formData.cgpa}
                      onChange={handleChange}
                      min="0"
                      max="4"
                      placeholder="3.50"
                      required
                    />
                    {errors.cgpa && <span className="error-text">{errors.cgpa}</span>}
                  </div>
                </>
              )}

              {['supervisor', 'coordinator', 'panel_member'].includes(formData.role) && (
                <>
                  <div className="input-group">
                    <label>Faculty Role *</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      required
                    >
                      <option value="supervisor">Supervisor</option>
                      <option value="panel_member">Panel Member</option>
                      <option value="coordinator">Coordinator</option>
                      <option value="hod">HOD</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label>Employee ID *</label>
                    <input
                      type="text"
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleChange}
                      placeholder="EMP-12345"
                      required
                    />
                    {errors.employeeId && <span className="error-text">{errors.employeeId}</span>}
                  </div>

                  <div className="input-group">
                    <label>Designation *</label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleChange}
                      placeholder="e.g., Assistant Professor"
                      required
                    />
                    {errors.designation && <span className="error-text">{errors.designation}</span>}
                  </div>

                  <div className="input-group">
                    <label>Department *</label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      placeholder="e.g., Computer Science"
                      required
                    />
                    {errors.department && <span className="error-text">{errors.department}</span>}
                  </div>
                </>
              )}

              <div className="input-group">
                <label>Password *</label>
                <div className="password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 8 characters"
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
                {errors.password && <span className="error-text">{errors.password}</span>}
              </div>

              <div className="input-group">
                <label>Confirm Password *</label>
                <div className="password-field">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex="-1"
                  >
                    {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
                {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
              </div>

              <button type="submit" className="submit-btn" disabled={isLoading}>
                {isLoading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
              </button>

              <div className="form-links">
                <span>Already have an account? <Link to="/login">Login</Link></span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
