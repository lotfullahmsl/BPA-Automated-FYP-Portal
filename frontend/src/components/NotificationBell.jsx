/**
 * Notification Bell Component
 * Reusable notification bell with dropdown for all pages
 */

import { Notifications } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import notificationService from '../services/notificationService';
import NotificationDropdown from './NotificationDropdown';

const NotificationBell = () => {
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        // Fetch unread count on mount
        fetchUnreadCount();

        // Poll for new notifications every 30 seconds
        const notificationInterval = setInterval(fetchUnreadCount, 30000);

        return () => {
            clearInterval(notificationInterval);
        };
    }, []);

    const fetchUnreadCount = async () => {
        try {
            const response = await notificationService.getMyNotifications(true, 1);
            if (response.success) {
                setUnreadCount(response.unread_count);
            }
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const handleNotificationUpdate = () => {
        // Refresh unread count when notifications are updated
        fetchUnreadCount();
    };

    return (
        <div className="notification-section" style={{ position: 'relative' }}>
            <motion.button
                className="notification-btn"
                whileHover={{ scale: 1.05 }}
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notifications"
            >
                <Notifications />
                {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                )}
            </motion.button>

            <NotificationDropdown
                isOpen={showNotifications}
                onClose={() => {
                    setShowNotifications(false);
                    handleNotificationUpdate();
                }}
            />
        </div>
    );
};

export default NotificationBell;
