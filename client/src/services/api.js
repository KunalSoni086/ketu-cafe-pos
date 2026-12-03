// import axios from 'axios';

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || '/api',
//   withCredentials: true,
//   timeout: 15000,
// });

// api.interceptors.response.use(
//   (res) => res,
//   (err) => {
//     const url = err.config?.url || '';
//     if (err.response?.status === 401 && !url.startsWith('/auth/')) {
//       window.dispatchEvent(new Event('auth:unauthorized'));
//     }
//     return Promise.reject(err);
//   }
// );

// export function getErrorMessage(err) {
//   if (err.response?.data?.message) return err.response.data.message;
//   if (err.code === 'ECONNABORTED') return 'The server took too long to respond. Try again.';
//   if (err.request) return 'Cannot reach the server. Check your connection and try again.';
//   return err.message || 'Something went wrong.';
// }

// export const authApi = {
//   login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
//   logout: () => api.post('/auth/logout').then((r) => r.data),
//   me: () => api.get('/auth/me').then((r) => r.data),
// };

// export const menuApi = {
//   list: () => api.get('/menu').then((r) => r.data),
//   categories: () => api.get('/menu/categories').then((r) => r.data),
// };

// export const billApi = {
//   create: (payload) => api.post('/bills', payload).then((r) => r.data),
//   list: (params) => api.get('/bills', { params }).then((r) => r.data),
//   get: (id) => api.get(`/bills/${id}`).then((r) => r.data),
//   todaySummary: () => api.get('/bills/today/summary').then((r) => r.data),
// };

// export const dashboardApi = {
//   stats: () => api.get('/dashboard/stats').then((r) => r.data),
// };

// export default api;















































import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_API_URL;

if (!BACKEND_URL && import.meta.env.PROD) {
    console.error('VITE_API_URL is missing from Vercel environment variables.');
}

const BASE_URL = BACKEND_URL
    ? `${BACKEND_URL.replace(/\/+$/, '').replace(/\/api$/, '')}/api`
    : '/api';

const api = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    timeout: 20000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const url = error.config?.url || '';

        if (
            error.response?.status === 401 &&
            !url.includes('/auth/login')
        ) {
            window.dispatchEvent(new Event('auth:unauthorized'));
        }

        return Promise.reject(error);
    }
);

// Error message helper
export function getErrorMessage(error) {
    if (error.response?.data?.message) {
        return error.response.data.message;
    }

    if (error.code === 'ECONNABORTED') {
        return 'The server took too long to respond. Try again.';
    }

    if (error.request) {
        return 'Cannot reach the server. Check your connection and try again.';
    }

    return error.message || 'Something went wrong.';
}

// Authentication APIs
export const authApi = {
    login: (email, password) =>
        api.post('/auth/login', { email, password }).then(res => res.data),

    logout: () =>
        api.post('/auth/logout').then(res => res.data),

    me: () =>
        api.get('/auth/me').then(res => res.data)
};

// Menu APIs
export const menuApi = {
    list: () =>
        api.get('/menu').then(res => res.data),

    categories: () =>
        api.get('/menu/categories').then(res => res.data)
};

// Billing APIs
export const billApi = {
    create: (payload) =>
        api.post('/bills', payload).then(res => res.data),

    list: (params) =>
        api.get('/bills', { params }).then(res => res.data),

    get: (id) =>
        api.get(`/bills/${id}`).then(res => res.data),

    todaySummary: () =>
        api.get('/bills/today/summary').then(res => res.data)
};

// Dashboard APIs
export const dashboardApi = {
    stats: () =>
        api.get('/dashboard/stats').then(res => res.data)
};

export default api;
