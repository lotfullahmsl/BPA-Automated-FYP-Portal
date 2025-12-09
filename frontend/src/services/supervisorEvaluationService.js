import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const supervisorEvaluationService = {
    // Get all evaluations for a group
    getGroupEvaluations: async (groupId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/supervisor-evaluations/group/${groupId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get group evaluations error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch evaluations'
            };
        }
    },

    // Get all evaluations for current supervisor
    getMyEvaluations: async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/supervisor-evaluations/my-evaluations`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get my evaluations error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch evaluations'
            };
        }
    },

    // Submit evaluation
    submitEvaluation: async (evaluationId, evaluationData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/supervisor-evaluations/${evaluationId}/submit`,
                evaluationData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Submit evaluation error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to submit evaluation'
            };
        }
    }
};

export default supervisorEvaluationService;
