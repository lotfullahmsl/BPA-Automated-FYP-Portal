import axios from 'axios';

const API_URL = 'http://localhost:5000/api/grades';

const getAuthHeader = () => ({
    headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
        'Content-Type': 'application/json'
    }
});

const gradeService = {
    // Get all grades (Coordinator)
    getAllGrades: async () => {
        try {
            const response = await axios.get(`${API_URL}/all`, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Get all grades error:', error);
            throw error;
        }
    },

    // Get student grade
    getStudentGrade: async (studentId) => {
        try {
            const response = await axios.get(`${API_URL}/student/${studentId}`, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Get student grade error:', error);
            throw error;
        }
    },

    // Get my grade (Student)
    getMyGrade: async () => {
        try {
            const response = await axios.get(`${API_URL}/my-grade`, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Get my grade error:', error);
            throw error;
        }
    },

    // Calculate grade
    calculateGrade: async (studentId) => {
        try {
            const response = await axios.post(
                `${API_URL}/calculate`,
                { student_id: studentId },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Calculate grade error:', error);
            throw error;
        }
    },

    // Update grade component
    updateGradeComponent: async (studentId, component, score) => {
        try {
            const response = await axios.put(
                `${API_URL}/student/${studentId}/update`,
                { component, score },
                getAuthHeader()
            );
            return response.data;
        } catch (error) {
            console.error('Update grade component error:', error);
            throw error;
        }
    },

    // Finalize all grades
    finalizeGrades: async () => {
        try {
            const response = await axios.post(`${API_URL}/finalize`, {}, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Finalize grades error:', error);
            throw error;
        }
    },

    // Get grade analytics
    getAnalytics: async () => {
        try {
            const response = await axios.get(`${API_URL}/analytics`, getAuthHeader());
            return response.data;
        } catch (error) {
            console.error('Get analytics error:', error);
            throw error;
        }
    },

    // Export grades to CSV
    exportGradesCSV: async () => {
        try {
            const response = await axios.get(`${API_URL}/export/csv`, {
                ...getAuthHeader(),
                responseType: 'blob'
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `fyp_grades_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            return { success: true };
        } catch (error) {
            console.error('Export grades CSV error:', error);
            throw error;
        }
    }
};

export default gradeService;
