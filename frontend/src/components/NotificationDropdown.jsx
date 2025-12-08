/**
 * Notification Dropdown Component
 * Displays user notifications in a dropdown
 */

import { CheckCircle, Close, Info, Notifications, Warning } from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../services/notificationService';
import './NotificationDropdown.css';

const NotificationDropdown = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
        }
    }, [isOpen]);

    const fetchNotifications = async () => {
        try {
            setIsLoading(true);
            const response = await notificationService.getMyNotifications(false, 10);

            if (response.success) {
                setNotifications(response.notifications);
                setUnreadCount(response.unread_count);
            }
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarkAsRead = async (notificationId, linkUrl) => {
        try {
            await notificationService.markAsRead(notificationId);

            // Update local state
            setNotifications(prev =>
                prev.map(n =>
                    n.notification_id === notificationId
                        ? { ...n, is_read: true }
                        : n
                )
            );
            setUnreadCount(prev => Math.max(0, prev - 1));

            // Navigate if link provided
            if (linkUrl) {
                navigate(linkUrl);
                onClose();
            }
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();

            // Update local state
            setNotifications(prev =>
                prev.map(n => ({ ...n, is_read: true }))
            );
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const handleDeleteNotification = async (notificationId, e) => {
        e.stopPropagation();

        try {
            await notificationService.deleteNotification(notificationId);

            // Update local state
            setNotifications(prev =>
                prev.filter(n => n.notification_id !== notificationId)
            );
            if (!notifications.find(n => n.notification_id === notificationId)?.is_read) {
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="notification-icon success" />;
            case 'warning':
                return <Warning className="notification-icon warning" />;
            case 'error':
                return <Warning className="notification-icon error" />;
            default:
                return <Info className="notification-icon info" />;
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="notification-overlay" onClick={onClose} />
            <AnimatePresence>
                <motion.div
                    className="notification-dropdown"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    <div className="notification-header">
                        <div className="notification-title">
                            <Notifications />
                            <span>Notifications</span>
                            {unreadCount > 0 && (
                                <span className="unread-badge">{unreadCount}</span>
                            )}
                        </div>
                        <div className="notification-actions">
                            {unreadCount > 0 && (
                                <button
                                    className="mark-all-read-btn"
                                    onClick={handleMarkAllAsRead}
                                    title="Mark all as read"
                                >
                                    Mark all read
                                </button>
                            )}
                            <button
                                className="close-btn"
                                onClick={onClose}
                                title="Close"
                            >
                                <Close />
                            </button>
                        </div>
                    </div>

                    <div className="notification-list">
                        {isLoading ? (
                            <div className="notification-loading">
                                <div className="spinner"></div>
                                <p>Loading notifications...</p>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="notification-empty">
                                <Notifications className="empty-icon" />
                                <p>No notifications</p>
                            </div>
                        ) : (
                            notifications.map((notification) => (
                                <motion.div
                                    key={notification.notification_id}
                                    className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
                                    onClick={() => handleMarkAsRead(notification.notification_id, notification.link_url)}
                                    whileHover={{ backgroundColor: '#f8f9fa' }}
                                >
                                    {getNotificationIcon(notification.notification_type)}
                                    <div className="notification-content">
                                        <div className="notification-item-title">
                                            {notification.title}
                                            {!notification.is_read && <span className="unread-dot"></span>}
                                        </div>
                                        <div className="notification-message">
                                            {notification.message}
                                        </div>
                                        <div className="notification-time">
                                            {formatTime(notification.created_at)}
                                        </div>
                                    </div>
                                    <button
                                        className="delete-notification-btn"
                                        onClick={(e) => handleDeleteNotification(notification.notification_id, e)}
                                        title="Delete"
                                    >
                                        <Close />
                                    </button>
                                </motion.div>
                            ))
                        )}
                    </div>

                    {notifications.length > 0 && (
                        <div className="notification-footer">
                            <button
                                className="view-all-btn"
                                onClick={() => {
                                    navigate('/notifications');
                                    onClose();
                                }}
                            >
                                View All Notifications
                            </button>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </>
    );
};

export default NotificationDropdown;
