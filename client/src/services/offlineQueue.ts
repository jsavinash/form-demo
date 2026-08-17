// Offline queue service using localStorage for persistence
// Stores pending observations when offline and syncs when back online
import { OfflineQueueItem } from '../types';

const QUEUE_KEY = 'trial_observation_offline_queue';

export const getOfflineQueue = (): OfflineQueueItem[] => {
    try {
        const data = localStorage.getItem(QUEUE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (err) {
        console.error('Error reading offline queue:', err);
        return [];
    }
};

export const addToOfflineQueue = (observation: any): OfflineQueueItem | null => {
    try {
        const queue = getOfflineQueue();
        const entry: OfflineQueueItem = {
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

export const removeFromOfflineQueue = (clientId: string): OfflineQueueItem[] => {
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

export const updateQueueItemStatus = (clientId: string, status: string): OfflineQueueItem[] => {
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

export const getPendingQueueItems = (): OfflineQueueItem[] => {
    return getOfflineQueue().filter((item) => item._syncStatus === 'pending');
};

export const clearOfflineQueue = (): void => {
    localStorage.removeItem(QUEUE_KEY);
};

export const getQueueCount = (): number => getOfflineQueue().length;