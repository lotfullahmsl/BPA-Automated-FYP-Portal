import axios from 'axios';

const API_URL = 'http://localhost:5000/api/defenses';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

const defenseEvaluationService = {
    // Get all defenses assigned to panel member
    getAssignedDefenses: async () => {
        try {
            const response = await axios.get(
                `${API_URL}/my-defenses`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get assigned defenses error:', error);
            throw error;
        }
    },

    // Get defense details for evaluation
    getDefenseDetails: async (defenseId) => {
        try {
            const response = await axios.get(
                `${API_URL}/${defenseId}`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get defense details error:', error);
            throw error;
        }
    },

    // Submit defense evaluation
    submitEvaluation: async (defenseId, evaluationData) => {
        try {
            const response = await axios.post(
                `${API_URL}/${defenseId}/evaluate`,
                evaluationData,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Submit evaluation error:', error);
            throw error;
        }
    },

    // Get my evaluation for a defense (check if already evaluated)
    getMyEvaluation: async (defenseId) => {
        try {
            const response = await axios.get(
                `${API_URL}/${defenseId}/evaluations`,
                getAuthHeader()
            );

            if (response.data.success) {
                // Get current user's faculty_id from localStorage
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                const facultyId = user.faculty_id;

                // Find evaluation by this faculty member
                const myEvaluation = response.data.evaluations.find(
                    e => e.evaluator_id === facultyId
                );
                return { success: true, evaluation: myEvaluation };
            }
            return response.data;
        } catch (error) {
            console.error('Get my evaluation error:', error);
            throw error;
        }
    },

    // Get all evaluations for a defense (for viewing results)
    getAllEvaluations: async (defenseId) => {
        try {
            const response = await axios.get(
                `${API_URL}/${defenseId}/evaluations`,
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Get all evaluations error:', error);
            throw error;
        }
    },

    // Respond to panel invitation (accept/decline)
    respondToInvitation: async (panelMemberId, response) => {
        try {
            const result = await axios.put(
                `${API_URL}/panel/${panelMemberId}/respond`,
                { response },
                getAuthHeader()
            );
            return result.data;
        } catch (error) {
            console.error('Respond to invitation error:', error);
            throw error;
        }
    },

    // Submit presentation for defense (Student)
    submitPresentation: async (defenseId, documentId) => {
        try {
            const response = await axios.post(
                `${API_URL}/${defenseId}/submit-presentation`,
                { document_id: documentId },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Submit presentation error:', error);
            throw error;
        }
    },

    // Mark defense as completed (Coordinator)
    markDefenseCompleted: async (defenseId) => {
        try {
            const response = await axios.put(
                `${API_URL}/${defenseId}/mark-completed`,
                {},
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Mark defense completed error:', error);
            throw error;
        }
    }
};

export default defenseEvaluationService;
