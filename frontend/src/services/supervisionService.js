import axios from 'axios';

const API_URL = 'http://localhost:5000/api/supervision';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

const supervisionService = {
    // Auto-assign supervisors using algorithm
    autoAssign: async (algorithm = 'expertise_match') => {
        try {
            const response = await axios.post(
                `${API_URL}/auto-assign`,
                { algorithm },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Auto-assign error:', error);
            throw error;
        }
    },

    // Get unassigned groups (approved proposals without supervisors)
    getUnassignedGroups: async () => {
        try {
            const response = await axios.get(
                `${API_URL}/unassigned-groups`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get unassigned groups error:', error);
            throw error;
        }
    },

    // Get available faculty for supervision
    getAvailableFaculty: async () => {
        try {
            const response = await axios.get(
                `${API_URL}/available-faculty`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get available faculty error:', error);
            throw error;
        }
    },

    // Manual supervisor assignment
    assignSupervisor: async (groupId, supervisorId) => {
        try {
            const response = await axios.post(
                `${API_URL}/assignments`,
                { group_id: groupId, supervisor_id: supervisorId },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Assign supervisor error:', error);
            throw error;
        }
    },

    // Get supervisor's students
    getSupervisorStudents: async () => {
        try {
            const response = await axios.get(
                `${API_URL}/my-groups`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get supervisor students error:', error);
            throw error;
        }
    },

    // Get group supervision details
    getGroupSupervision: async (groupId) => {
        try {
            const response = await axios.get(
                `${API_URL}/group/${groupId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get group supervision error:', error);
            throw error;
        }
    }
};

export default supervisionService;
