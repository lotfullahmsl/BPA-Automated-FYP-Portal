import api from './api';

const dashboardService = {
    // Student Dashboard
    getStudentDashboard: async () => {
        try {
            // api.get already returns response.data due to interceptor
            const data = await api.get('/students/dashboard');
            return data;
        } catch (error) {
            console.error('Error fetching student dashboard:', error);
            return {
                success: false,
                error: error.response?.data?.error || error.message || 'Failed to fetch dashboard'
            };
        }
    },

    // Supervisor Dashboard
    getSupervisorDashboard: async () => {
        try {
            const data = await api.get('/supervision/dashboard');
            return data;
        } catch (error) {
            console.error('Error fetching supervisor dashboard:', error);
            return {
                success: false,
                error: error.response?.data?.error || error.message || 'Failed to fetch dashboard'
            };
        }
    },

    // Coordinator Dashboard
    getCoordinatorDashboard: async () => {
        try {
            const data = await api.get('/coordinator/dashboard');
            return data;
        } catch (error) {
            console.error('Error fetching coordinator dashboard:', error);
            return {
                success: false,
                error: error.response?.data?.error || error.message || 'Failed to fetch dashboard'
            };
        }
    },

    // Panel Dashboard
    getPanelDashboard: async () => {
        try {
            const response = await api.get('/panel/dashboard');
            return response.data;
        } catch (error) {
            console.error('Error fetching panel dashboard:', error);
            throw error;
        }
    }
};

export default dashboardService;
