// API service for communicating with the backend
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper to handle fetch requests
const request = async (path, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `Request failed with status ${response.status}`);
    }

    return response.json();
};

// Trial Groups API
export const trialGroupsApi = {
    getAll: () => request('/trial-groups'),
    getById: (id) => request(`/trial-groups/${id}`),
    create: (data) => request('/trial-groups', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id, data) => request(`/trial-groups/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id) => request(`/trial-groups/${id}`, {
        method: 'DELETE',
    }),
};

// Observations API
export const observationsApi = {
    getAll: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request(`/observations${query ? `?${query}` : ''}`);
    },
    getById: (id) => request(`/observations/${id}`),
    create: (data) => request('/observations', {
        method: 'POST',
        body: JSON.stringify(data),
    }),
    update: (id, data) => request(`/observations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    }),
    delete: (id) => request(`/observations/${id}`, {
        method: 'DELETE',
    }),
    sync: (items) => request('/observations/sync', {
        method: 'POST',
        body: JSON.stringify(items),
    }),
    getHistory: (trialGroupId) => request(`/observations/history/${trialGroupId}`),
};

// File upload API
export const uploadApi = {
    uploadFile: (file, type = 'image') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', type);

        const token = localStorage.getItem('token');
        return fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: formData,
        }).then(async (res) => {
            if (!res.ok) {
                const error = await res.json().catch(() => ({}));
                throw new Error(error.message || 'Upload failed');
            }
            return res.json();
        });
    },
};

// Auth API
export const authApi = {
    login: (credentials) => request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    }),
    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
};