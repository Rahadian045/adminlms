import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Correct base URL for admin prefixed routes
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true // Important for Sanctum/Session auth
});

// Interceptor to add X-XSRF-TOKEN from cookie
api.interceptors.request.use((config) => {
    const token = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    if (token) {
        config.headers['X-XSRF-TOKEN'] = decodeURIComponent(token[1]);
    }
    return config;
});

export default api;
