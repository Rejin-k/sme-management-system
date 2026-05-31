import axios from 'axios';

// 1. Point to your Django Backend
const axiosInstance = axios.create({
    baseURL: 'http://127.0.0.1:8000/api',
    headers: {
        'Content-Type': 'application/json',
        accept: 'application/json',
    },
});

// 2. The Interceptor (Attaches Token)
axiosInstance.interceptors.request.use(
    (config) => {
        // Must match the key used in AuthContext
        const tokensString = localStorage.getItem('authTokens');
        const tokens = tokensString ? JSON.parse(tokensString) : null;

        if (tokens?.access) {
            config.headers.Authorization = `Bearer ${tokens.access}`;
            console.log("Attached Token:", tokens.access); // Debugging line
        } else {
            console.warn("No access token found in localStorage");
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axiosInstance;