import api from './api';

export const authService = {
    login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        console.log('Auth service received response:', response);

        if (response.success) {
            console.log('Storing token:', response.access_token);
            console.log('Storing user:', response.user);
            console.log('Role data:', response.role_data);

            // Merge user data with role_data (includes group_id for students)
            const userData = {
                ...response.user,
                ...response.role_data
            };

            localStorage.setItem('token', response.access_token);
            localStorage.setItem('user', JSON.stringify(userData));
            console.log('Token stored:', localStorage.getItem('token'));
            console.log('User data stored:', userData);
        }
        return response;
    },

    register: async (userData) => {
        return await api.post('/auth/register', userData);
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },
};
