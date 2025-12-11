import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const defenseService = {
    // Schedule defense (Coordinator)
    scheduleDefense: async (defenseData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/defenses/schedule`,
                defenseData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Schedule defense error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to schedule defense',
                conflicts: error.response?.data?.conflicts || []
            };
        }
    },

    // Assign panel members (Coordinator)
    assignPanel: async (defenseId, panelMembers) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/defenses/${defenseId}/assign-panel`,
                { panel_members: panelMembers },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Assign panel error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to assign panel'
            };
        }
    },

    // Get my defenses (Faculty)
    getMyDefenses: async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/defenses/my-defenses`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get my defenses error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch defenses'
            };
        }
    },

    // Submit defense evaluation (Panel member)
    submitEvaluation: async (defenseId, evaluationData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/defenses/${defenseId}/evaluate`,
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
    },

    // Finalize defense (Coordinator)
    finalizeDefense: async (defenseId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/defenses/${defenseId}/finalize`,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Finalize defense error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to finalize defense'
            };
        }
    },

    // Get defense for proposal
    getProposalDefense: async (proposalId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/defenses/proposal/${proposalId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get proposal defense error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch defense'
            };
        }
    },

    // Get all defenses for group
    getGroupDefenses: async (groupId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/defenses/group/${groupId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get group defenses error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch defenses'
            };
        }
    },

    // Get defense summary with weighted scores
    getDefenseSummary: async (groupId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/defenses/group/${groupId}/summary`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get defense summary error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch summary'
            };
        }
    },

    // Mark defense as completed (Coordinator)
    markDefenseCompleted: async (defenseId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(
                `${API_URL}/defenses/${defenseId}/mark-completed`,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Mark defense completed error:', error);
            throw error;
        }
    },

    // Get defense details with evaluations (Coordinator)
    getDefenseDetails: async (defenseId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${API_URL}/defenses/${defenseId}/details`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('Get defense details error:', error);
            return {
                success: false,
                error: error.response?.data?.error || 'Failed to fetch defense details'
            };
        }
    }
};

export default defenseService;
