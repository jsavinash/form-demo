// Offline queue service using localStorage for persistence
// Stores pending observations when offline and syncs when back online

const QUEUE_KEY = 'trial_observation_offline_queue';

export const getOfflineQueue = () => {
    try {
        const data = localStorage.getItem(QUEUE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (err) {
        console.error('Error reading offline queue:', err);
        return [];
    }
};

export const addToOfflineQueue = (observation) => {
    try {
        const queue = getOfflineQueue();
        const entry = {
            ...observation,
            _queuedAt: new Date().toISOString(),
            _syncStatus: 'pending',
        };
        queue.push(entry);
        localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
        return entry;
    } catch (err) {
        console.error('Error adding to offline queue:', err);
        return null;
    }
};

export const removeFromOfflineQueue = (clientId) => {
    try {
        const queue = getOfflineQueue();
        const filtered = queue.filter((item) => item.clientId !== clientId);
        localStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
        return filtered;
    } catch (err) {
        console.error('Error removing from offline queue:', err);
        return [];
    }
};

export const updateQueueItemStatus = (clientId, status) => {
    try {
        const queue = getOfflineQueue();
        const updated = queue.map((item) =>
            item.clientId === clientId ? { ...item, _syncStatus: status } : item
        );
        localStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
        return updated;
    } catch (err) {
        console.error('Error updating queue item:', err);
        return [];
    }
};

export const getPendingQueueItems = () => {
    return getOfflineQueue().filter((item) => item._syncStatus === 'pending');
};

export const clearOfflineQueue = () => {
    localStorage.removeItem(QUEUE_KEY);
};

export const getQueueCount = () => getOfflineQueue().length;