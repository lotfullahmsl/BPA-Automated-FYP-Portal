import axios from 'axios';

const API_URL = 'http://localhost:5000/api/progress';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

export const progressService = {
    // Get all progress reports for a group
    getGroupReports: async (groupId) => {
        const response = await axios.get(`${API_URL}/reports/group/${groupId}`, getAuthHeader());
        return response.data;
    },

    // Submit a new progress report
    submitReport: async (reportData) => {
        const response = await axios.post(`${API_URL}/reports`, reportData, getAuthHeader());
        return response.data;
    },

    // Get specific progress report
    getReport: async (reportId) => {
        const response = await axios.get(`${API_URL}/reports/${reportId}`, getAuthHeader());
        return response.data;
    },

    // Provide feedback on progress report (Supervisor)
    provideFeedback: async (reportId, feedback, rating) => {
        const response = await axios.post(
            `${API_URL}/reports/${reportId}/feedback`,
            { feedback, rating },
            getAuthHeader()
        );
        return response.data;
    },

    // Get progress dashboard for a group
    getProgressDashboard: async (groupId) => {
        const response = await axios.get(`${API_URL}/dashboard/group/${groupId}`, getAuthHeader());
        return response.data;
    },

    // Get progress reports for supervisor (all supervised groups)
    getSupervisorReports: async (supervisorId) => {
        const response = await axios.get(`${API_URL}/reports/supervisor/${supervisorId}`, getAuthHeader());
        return response.data;
    }
};

export default progressService;
