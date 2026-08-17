// API service for communicating with the backend
import { TrialGroup, Observation, User } from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

interface RequestOptions {
    method?: string;
    body?: string;
    headers?: Record<string, string>;
}

// Helper to handle fetch requests
const request = async (path: string, options: RequestOptions = {}): Promise<any> => {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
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
    getAll: (): Promise<TrialGroup[]> => request('/trial-groups'),
    getById: (id: string): Promise<TrialGroup> => request(`/trial-groups/${id}`),
    create: (data: Partial<TrialGroup>): Promise<TrialGroup> =>
        request('/trial-groups', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
    update: (id: string, data: Partial<TrialGroup>): Promise<TrialGroup> =>
        request(`/trial-groups/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
    delete: (id: string): Promise<any> =>
        request(`/trial-groups/${id}`, {
            method: 'DELETE',
        }),
};

// Observations API
export const observationsApi = {
    getAll: (params: any = {}): Promise<any> => {
        const query = new URLSearchParams(params).toString();
        return request(`/observations${query ? `?${query}` : ''}`);
    },
    getById: (id: string): Promise<Observation> => request(`/observations/${id}`),
    create: (data: any): Promise<Observation> =>
        request('/observations', {
            method: 'POST',
            body: JSON.stringify(data),
        }),
    update: (id: string, data: any): Promise<Observation> =>
        request(`/observations/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        }),
    delete: (id: string): Promise<any> =>
        request(`/observations/${id}`, {
            method: 'DELETE',
        }),
    sync: (items: any[]): Promise<{ results: any[] }> =>
        request('/observations/sync', {
            method: 'POST',
            body: JSON.stringify(items),
        }),
    getHistory: (trialGroupId: string): Promise<any> =>
        request(`/observations/history/${trialGroupId}`),
};

// File upload API
export const uploadApi = {
    uploadFile: (file: File, type: string = 'image'): Promise<any> => {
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
    login: (credentials: any): Promise<any> =>
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        }),
    logout: (): void => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    getCurrentUser: (): User | null => {
        const user = localStorage.getItem('user');
        return user ? (JSON.parse(user) as User) : null;
    },
};