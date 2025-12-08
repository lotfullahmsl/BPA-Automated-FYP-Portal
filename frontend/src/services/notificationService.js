/**
 * Notification Service
 * All Phases: In-app notifications
 * 
 * Handles fetching and managing user notifications
 */

import api from './api';

const notificationService = {
    /**
     * Get current user's notifications
     * @param {boolean} unreadOnly - Only fetch unread notifications
     * @param {number} limit - Number of notifications to fetch
     * @returns {Promise} API response with notifications
     */
    getMyNotifications: async (unreadOnly = false, limit = 20) => {
        return await api.get(`/notifications/my-notifications?unread_only=${unreadOnly}&limit=${limit}`);
    },

    /**
     * Mark notification as read
     * @param {number} notificationId - Notification ID
     * @returns {Promise} API response
     */
    markAsRead: async (notificationId) => {
        return await api.post(`/notifications/${notificationId}/mark-read`);
    },

    /**
     * Mark all notifications as read
     * @returns {Promise} API response
     */
    markAllAsRead: async () => {
        return await api.post('/notifications/mark-all-read');
    },

    /**
     * Delete notification
     * @param {number} notificationId - Notification ID
     * @returns {Promise} API response
     */
    deleteNotification: async (notificationId) => {
        return await api.delete(`/notifications/${notificationId}`);
    }
};

export default notificationService;
