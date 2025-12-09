import axios from 'axios';

const API_URL = 'http://localhost:5000/api/milestones';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

export const milestoneService = {
    // Get all milestones for a group
    getGroupMilestones: async (groupId) => {
        const response = await axios.get(`${API_URL}/group/${groupId}`, getAuthHeader());
        return response.data;
    },

    // Create a new milestone
    createMilestone: async (milestoneData) => {
        const response = await axios.post(API_URL, milestoneData, getAuthHeader());
        return response.data;
    },

    // Update milestone
    updateMilestone: async (milestoneId, milestoneData) => {
        const response = await axios.put(`${API_URL}/${milestoneId}`, milestoneData, getAuthHeader());
        return response.data;
    },

    // Complete milestone
    completeMilestone: async (milestoneId, submissionNotes) => {
        const response = await axios.post(
            `${API_URL}/${milestoneId}/submit`,
            { submission_notes: submissionNotes },
            getAuthHeader()
        );
        return response.data;
    },

    // Delete milestone
    deleteMilestone: async (milestoneId) => {
        const response = await axios.delete(`${API_URL}/${milestoneId}`, getAuthHeader());
        return response.data;
    },

    // Get milestones for supervisor (all supervised groups)
    getSupervisorMilestones: async (supervisorId) => {
        const response = await axios.get(`${API_URL}/supervisor/${supervisorId}`, getAuthHeader());
        return response.data;
    },

    // Approve milestone (Supervisor)
    approveMilestone: async (milestoneId, feedback) => {
        const response = await axios.post(
            `${API_URL}/${milestoneId}/approve`,
            { feedback },
            getAuthHeader()
        );
        return response.data;
    }
};

export default milestoneService;
