import axios from 'axios';

const API_URL = 'http://localhost:5000/api/logbook';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

const logbookService = {
    // Create a new logbook entry
    createEntry: async (entryData) => {
        try {
            const response = await axios.post(
                `${API_URL}/entries`,
                entryData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Create logbook entry error:', error);
            throw error;
        }
    },

    // Get all logbook entries for a group
    getGroupEntries: async (groupId) => {
        try {
            const response = await axios.get(
                `${API_URL}/group/${groupId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get group logbook entries error:', error);
            throw error;
        }
    },

    // Get all logbook entries for a supervisor
    getSupervisorEntries: async (supervisorId) => {
        try {
            const response = await axios.get(
                `${API_URL}/supervisor/${supervisorId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get supervisor logbook entries error:', error);
            throw error;
        }
    },

    // Get single logbook entry
    getEntry: async (entryId) => {
        try {
            const response = await axios.get(
                `${API_URL}/entries/${entryId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get logbook entry error:', error);
            throw error;
        }
    },

    // Update logbook entry
    updateEntry: async (entryId, updateData) => {
        try {
            const response = await axios.put(
                `${API_URL}/entries/${entryId}`,
                updateData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Update logbook entry error:', error);
            throw error;
        }
    },

    // Verify logbook entry (supervisor)
    verifyEntry: async (entryId, verificationData) => {
        try {
            const response = await axios.put(
                `${API_URL}/entries/${entryId}/verify`,
                verificationData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Verify logbook entry error:', error);
            throw error;
        }
    },

    // Request revision on logbook entry (supervisor)
    requestRevision: async (entryId, feedback) => {
        try {
            const response = await axios.put(
                `${API_URL}/entries/${entryId}/revision`,
                { feedback },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Request revision error:', error);
            throw error;
        }
    },

    // Reject logbook entry (supervisor)
    rejectEntry: async (entryId, feedback) => {
        try {
            const response = await axios.put(
                `${API_URL}/entries/${entryId}/reject`,
                { feedback },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Reject logbook entry error:', error);
            throw error;
        }
    }
};

export default logbookService;
