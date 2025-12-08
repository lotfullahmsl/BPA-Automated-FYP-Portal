import axios from 'axios';

const API_URL = 'http://localhost:5000/api/meetings';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

const meetingService = {
    // Schedule a new meeting
    scheduleMeeting: async (meetingData) => {
        try {
            const response = await axios.post(
                API_URL,
                meetingData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Schedule meeting error:', error);
            throw error;
        }
    },

    // Get all meetings for a supervisor
    getSupervisorMeetings: async (supervisorId) => {
        try {
            const response = await axios.get(
                `${API_URL}/supervisor/${supervisorId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get supervisor meetings error:', error);
            throw error;
        }
    },

    // Get all meetings for a group
    getGroupMeetings: async (groupId) => {
        try {
            const response = await axios.get(
                `${API_URL}/group/${groupId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get group meetings error:', error);
            throw error;
        }
    },

    // Get meeting details
    getMeeting: async (meetingId) => {
        try {
            const response = await axios.get(
                `${API_URL}/${meetingId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get meeting error:', error);
            throw error;
        }
    },

    // Update meeting
    updateMeeting: async (meetingId, updateData) => {
        try {
            const response = await axios.put(
                `${API_URL}/${meetingId}`,
                updateData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Update meeting error:', error);
            throw error;
        }
    },

    // Complete meeting with notes
    completeMeeting: async (meetingId, completionData) => {
        try {
            const response = await axios.put(
                `${API_URL}/${meetingId}/complete`,
                completionData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Complete meeting error:', error);
            throw error;
        }
    }
};

export default meetingService;
