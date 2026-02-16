import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5084/api', // Confirm your backend port is 5084
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;