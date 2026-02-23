import axios from 'axios';

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'https://newsapp-backend-mly8.onrender.com').replace(/\/$/, '');

const api = axios.create({
    baseURL: BASE_URL,
});

// Interceptor to add auth token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('admin');
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const getProfile = async () => {
    const response = await api.get('/api/admin/profile');
    return response.data;
};

export const updateProfile = async (formData: FormData) => {
    const response = await api.put('/api/admin/profile', formData);
    return response.data;
};

// News APIs
export const fetchNewsApi = async (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
    source?: string;
}) => {
    // Clean empty params
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== "" && v !== undefined && v !== null)
    );
    const response = await api.get('/api/admin/news', { params: cleanParams });
    return response.data;
};

export const addNewsApi = async (formData: FormData) => {
    const response = await api.post('/api/admin/news', formData);
    return response.data;
};

export const updateNewsApi = async (id: string, formData: FormData) => {
    // Let Axios handle Content-Type and boundary automatically
    const response = await api.put(`/api/admin/news/${id}`, formData);
    return response.data;
};

export const deleteNewsApi = async (id: string) => {
    console.log(`Attempting to delete news at: ${BASE_URL}/api/admin/news/${id}`);
    const response = await api.delete(`/api/admin/news/${id}`);
    return response.data;
};

export const toggleNewsStatusApi = async (id: string, status: string) => {
    const response = await api.put(`/api/admin/news/${id}`, { status });
    return response.data;
};

export const incrementViewCountApi = async (id: string) => {
    const response = await api.put(`/api/news/${id}/view`);
    return response.data;
};

export const getSingleNewsApi = async (id: string) => {
    const response = await api.get(`/api/admin/news/${id}`);
    return response.data;
};

// Categories for dropdowns
export const fetchCategoriesApi = async (params?: { search?: string }) => {
    const response = await api.get('/api/categories', { params });
    return response.data;
};

export const addCategoryApi = async (data: { name: string, slug: string, description?: string }) => {
    const response = await api.post('/api/categories', data);
    return response.data;
};

export const updateCategoryApi = async (id: string, data: { name: string, slug: string, description?: string }) => {
    const response = await api.put(`/api/categories/${id}`, data);
    return response.data;
};

export const deleteCategoryApi = async (id: string) => {
    const response = await api.delete(`/api/categories/${id}`);
    return response.data;
};

// Dashboard APIs
export const fetchDashboardApi = async () => {
    const response = await api.get('/api/admin/dashboard');
    return response.data;
};

// User Submitted News APIs
export const fetchSubmissionStatsApi = async () => {
    const response = await api.get('/api/admin/submissions/stats');
    return response.data;
};

export const fetchSubmissionsApi = async (params: {
    status?: string;
    page?: number;
    limit?: number;
    search?: string;
}) => {
    const response = await api.get('/api/admin/submissions', { params });
    return response.data;
};

export const approveSubmissionApi = async (id: string) => {
    const response = await api.put(`/api/admin/submissions/${id}/approve`);
    return response.data;
};

export const rejectSubmissionApi = async (id: string) => {
    const response = await api.put(`/api/admin/submissions/${id}/reject`);
    return response.data;
};

export const markSubmissionFakeApi = async (id: string) => {
    const response = await api.put(`/api/admin/submissions/${id}/mark-fake`);
    return response.data;
};

// User Management APIs
export const fetchUserStatsApi = async () => {
    const response = await api.get('/api/admin/users/stats');
    return response.data;
};

export const fetchUsersApi = async (params: {
    page?: number;
    status?: string;
    search?: string;
    limit?: number;
}) => {
    const response = await api.get('/api/admin/users', { params });
    return response.data;
};

export const blockUserApi = async (id: string) => {
    const response = await api.put(`/api/admin/users/${id}/block`);
    return response.data;
};

export const unblockUserApi = async (id: string) => {
    const response = await api.put(`/api/admin/users/${id}/unblock`);
    return response.data;
};

export const deleteUserApi = async (id: string) => {
    const response = await api.delete(`/api/admin/users/${id}`);
    return response.data;
};

export const fetchUserDetailsApi = async (id: string) => {
    const response = await api.get(`/api/admin/users/${id}`);
    return response.data;
};

// Notification APIs
export const fetchNotificationsApi = async (params?: { page?: number; limit?: number }) => {
    const response = await api.get('/api/notifications', { params });
    return response.data;
};

export const fetchUnreadNotificationsApi = async () => {
    const response = await api.get('/api/notifications/unread');
    return response.data;
};

export const fetchNotificationStatsApi = async () => {
    const response = await api.get('/api/notifications/stats');
    return response.data;
};

export const markNotificationReadApi = async (id: string) => {
    const response = await api.put(`/api/notifications/${id}/read`);
    return response.data;
};

export const sendNotificationApi = async (formData: FormData) => {
    const response = await api.post('/api/notifications/send', formData);
    return response.data;
};

// Settings APIs
export const saveSettingsApi = async (settings: any) => {
    const response = await api.post('/api/settings/save-all', settings);
    return response.data;
};

export const fetchSettingsApi = async () => {
    const response = await api.get('/api/settings/me');
    return response.data;
};

export const fetchSystemInfoApi = async () => {
    const response = await api.get('/api/settings/system');
    return response.data;
};

export const getImageUrl = (url: any) => {
    if (!url) return "https://via.placeholder.com/400x300?text=No+Image";

    // If url is an object, try to get a string from it
    let path = url;
    if (typeof url === 'object') {
        path = url.en || url.hi || Object.values(url)[0] || "";
    }

    if (!path || typeof path !== 'string') return "https://via.placeholder.com/400x300?text=No+Image";

    if (path.startsWith('data:image') || path.startsWith('/9j/') || path.startsWith('9j/') || path.length > 500) {
        if (path.startsWith('data:image')) return path;
        const cleanUrl = path.startsWith('/') ? path.substring(1) : path;
        return `data:image/jpeg;base64,${cleanUrl}`;
    }
    if (path.startsWith('http')) return path;

    // Ensure slash between BASE_URL and url
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${BASE_URL}${cleanPath}`;
};

export { BASE_URL };
export default api;
