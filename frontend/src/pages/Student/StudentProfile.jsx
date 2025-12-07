/**
 * Student Profile Page
 * Route: /student/profile
 * Purpose: Manage personal information
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Person, Email, Phone, School, MenuBook, Lock, Notifications, Save, ArrowBack,
  Edit, CloudUpload, Visibility, VisibilityOff, Message
} from '@mui/icons-material';
import universityLogo from '../../assets/university-logo.png';
import './StudentProfile.css';

const StudentProfile = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [profilePic, setProfilePic] = useState('https://via.placeholder.com/150?text=Profile');
  const [personalInfo, setPersonalInfo] = useState({
    name: 'Muhammad Hamza',
    email: 'hamza@example.com',
    phone: '+92 300 1234567'
  });
  const [academicInfo, setAcademicInfo] = useState({
    registration: 'BU-2021-12345',
    program: 'BS Computer Science',
    semester: '8th',
    cgpa: '3.45'
  });
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    app: true
  });
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  // Mock user data load
  useEffect(() => {
    // Simulate loading from API/localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setPersonalInfo(user.personal || personalInfo);
      setAcademicInfo(user.academic || academicInfo);
      setNotifications(user.notifications || notifications);
    }
    setIsEditing(false);
  }, []);

  // Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString([], { timeStyle: 'short' });
      setCurrentTime(timeString);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleProfilePicUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePersonalChange = (e) => {
    setPersonalInfo({ ...personalInfo, [e.target.name]: e.target.value });
  };

  const handleAcademicChange = (e) => {
    setAcademicInfo({ ...academicInfo, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleNotificationChange = (e) => {
    setNotifications({ ...notifications, [e.target.name]: e.target.checked });
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const validatePassword = () => {
    if (passwordData.new !== passwordData.confirm) {
      alert('New passwords do not match!');
      return false;
    }
    if (passwordData.new.length < 6) {
      alert('New password must be at least 6 characters!');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (isEditing && passwordData.new) {
      if (!validatePassword()) return;
    }
    setLoading(true);
    // Simulate API save
    await new Promise(resolve => setTimeout(resolve, 2000));
    // Update localStorage with all data
    localStorage.setItem('user', JSON.stringify({ 
      personal: personalInfo, 
      academic: academicInfo, 
      notifications 
    }));
    // Simulate password change if provided
    if (passwordData.new) {
      setPasswordData({ current: '', new: '', confirm: '' });
    }
    setIsEditing(false);
    setLoading(false);
    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset to original values if needed (load from storage)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setPersonalInfo(user.personal || personalInfo);
      setAcademicInfo(user.academic || academicInfo);
      setNotifications(user.notifications || notifications);
      setPasswordData({ current: '', new: '', confirm: '' });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const formVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 120 } }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="loading-spinner"
        />
        Saving changes...
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Header */}
      <header className="profile-header">
        <div className="header-left">
          <motion.button onClick={() => navigate('/student/dashboard')} whileHover={{ scale: 1.05 }}>
            <ArrowBack />
          </motion.button>
          <img src={universityLogo} alt="Bahria University" className="header-logo" />
          <span className="university-name">Bahria University</span>
        </div>
        <div className="header-center">
          <h1>Profile Management</h1>
        </div>
        <div className="header-right">
          <div className="time-container">
            <div className="time-circle">
              <span className="current-time">{currentTime}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="profile-wrapper">
        <motion.div 
          className="profile-container" 
          variants={containerVariants} 
          initial="hidden" 
          animate="visible"
        >
          {/* Profile Picture */}
          <motion.div className="profile-pic-section" variants={formVariants}>
            <div className="pic-upload">
              <motion.img 
                src={profilePic} 
                alt="Profile" 
                className="profile-image" 
                whileHover={{ scale: 1.02 }}
              />
              <label htmlFor="pic-upload" className="upload-btn">
                <CloudUpload />
                <input 
                  id="pic-upload" 
                  type="file" 
                  accept="image/*" 
                  onChange={handleProfilePicUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <p className="pic-caption">Upload a professional photo</p>
          </motion.div>

          {/* Personal Info */}
          <motion.section className="info-section" variants={formVariants}>
            <h2><Person /> Personal Information</h2>
            <form>
              <div className="form-group">
                <label htmlFor="name"><Email /> Name</label>
                <input 
                  id="name"
                  type="text" 
                  name="name" 
                  value={personalInfo.name} 
                  onChange={handlePersonalChange}
                  disabled={!isEditing}
                  placeholder="Enter your full name"
                />
              </div>
              <div className="form-group">
                <label htmlFor="email"><Email /> Email</label>
                <input 
                  id="email"
                  type="email" 
                  name="email" 
                  value={personalInfo.email} 
                  onChange={handlePersonalChange}
                  disabled={!isEditing}
                  placeholder="Enter your email address"
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone"><Phone /> Phone</label>
                <input 
                  id="phone"
                  type="tel" 
                  name="phone" 
                  value={personalInfo.phone} 
                  onChange={handlePersonalChange}
                  disabled={!isEditing}
                  placeholder="Enter your phone number"
                />
              </div>
            </form>
          </motion.section>

          {/* Academic Info */}
          <motion.section className="info-section" variants={formVariants}>
            <h2><School /> Academic Information</h2>
            <form>
              <div className="form-group">
                <label htmlFor="registration"><MenuBook /> Registration No.</label>
                <input 
                  id="registration"
                  type="text" 
                  name="registration" 
                  value={academicInfo.registration} 
                  onChange={handleAcademicChange}
                  disabled={!isEditing}
                  placeholder="Enter registration number"
                />
              </div>
              <div className="form-group">
                <label htmlFor="program"><MenuBook /> Program</label>
                <input 
                  id="program"
                  type="text" 
                  name="program" 
                  value={academicInfo.program} 
                  onChange={handleAcademicChange}
                  disabled={!isEditing}
                  placeholder="Enter your program"
                />
              </div>
              <div className="form-group">
                <label htmlFor="semester"><MenuBook /> Semester</label>
                <input 
                  id="semester"
                  type="text" 
                  name="semester" 
                  value={academicInfo.semester} 
                  onChange={handleAcademicChange}
                  disabled={!isEditing}
                  placeholder="Enter current semester"
                />
              </div>
              <div className="form-group">
                <label htmlFor="cgpa"><MenuBook /> CGPA</label>
                <input 
                  id="cgpa"
                  type="number" 
                  step="0.01" 
                  min="0" 
                  max="4"
                  name="cgpa" 
                  value={academicInfo.cgpa} 
                  onChange={handleAcademicChange}
                  disabled={!isEditing}
                  placeholder="Enter your CGPA"
                />
              </div>
            </form>
          </motion.section>

          {/* Change Password */}
          <motion.section className="info-section" variants={formVariants}>
            <h2><Lock /> Change Password</h2>
            <form>
              <div className="form-group">
                <label htmlFor="current">Current Password</label>
                <div className="password-input-wrapper">
                  <input 
                    id="current"
                    type={showPassword.current ? 'text' : 'password'} 
                    name="current" 
                    value={passwordData.current} 
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    disabled={!isEditing}
                  />
                  <button 
                    type="button" 
                    className="password-toggle"
                    onClick={() => togglePasswordVisibility('current')}
                  >
                    {showPassword.current ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="new">New Password</label>
                <div className="password-input-wrapper">
                  <input 
                    id="new"
                    type={showPassword.new ? 'text' : 'password'} 
                    name="new" 
                    value={passwordData.new} 
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                    disabled={!isEditing}
                  />
                  <button 
                    type="button" 
                    className="password-toggle"
                    onClick={() => togglePasswordVisibility('new')}
                  >
                    {showPassword.new ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="confirm">Confirm New Password</label>
                <div className="password-input-wrapper">
                  <input 
                    id="confirm"
                    type={showPassword.confirm ? 'text' : 'password'} 
                    name="confirm" 
                    value={passwordData.confirm} 
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    disabled={!isEditing}
                  />
                  <button 
                    type="button" 
                    className="password-toggle"
                    onClick={() => togglePasswordVisibility('confirm')}
                  >
                    {showPassword.confirm ? <VisibilityOff /> : <Visibility />}
                  </button>
                </div>
              </div>
            </form>
          </motion.section>

          {/* Notification Preferences */}
          <motion.section className="info-section" variants={formVariants}>
            <h2><Notifications /> Notification Preferences</h2>
            <div className="checkbox-group">
              <div className="notification-option">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="email" 
                    checked={notifications.email} 
                    onChange={handleNotificationChange}
                    disabled={!isEditing}
                  />
                  <span className="checkmark"></span>
                  <div className="label-content">
                    <Email className="option-icon" />
                    <span>Email Notifications</span>
                  </div>
                </label>
              </div>
              <div className="notification-option">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="sms" 
                    checked={notifications.sms} 
                    onChange={handleNotificationChange}
                    disabled={!isEditing}
                  />
                  <span className="checkmark"></span>
                  <div className="label-content">
                    <Message className="option-icon" />
                    <span>SMS Notifications</span>
                  </div>
                </label>
              </div>
              <div className="notification-option">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    name="app" 
                    checked={notifications.app} 
                    onChange={handleNotificationChange}
                    disabled={!isEditing}
                  />
                  <span className="checkmark"></span>
                  <div className="label-content">
                    <Notifications className="option-icon" />
                    <span>App Push Notifications</span>
                  </div>
                </label>
              </div>
            </div>
          </motion.section>

          {/* Actions */}
          <motion.div className="action-buttons" variants={formVariants}>
            {isEditing ? (
              <>
                <motion.button 
                  onClick={handleSave} 
                  whileHover={{ scale: 1.05 }} 
                  className="save-btn"
                >
                  <Save /> Save Changes
                </motion.button>
                <motion.button 
                  onClick={handleCancel} 
                  whileHover={{ scale: 1.05 }} 
                  className="cancel-btn"
                >
                  Cancel
                </motion.button>
              </>
            ) : (
              <motion.button 
                onClick={() => setIsEditing(true)} 
                whileHover={{ scale: 1.05 }} 
                className="edit-btn"
              >
                <Edit /> Edit Profile
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentProfile;