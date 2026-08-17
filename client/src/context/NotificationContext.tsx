import React, { createContext, useContext, useState, useCallback } from 'react';
import { Snackbar, Alert, Slide } from '@mui/material';
import { NotificationOptions } from '../types';

type AlertSeverity = 'success' | 'error' | 'warning' | 'info';

interface Notification {
    id: number;
    message: string;
    severity: AlertSeverity;
    autoHideDuration: number;
}

interface NotificationContextValue {
    showNotification: (message: string, severity?: string, options?: NotificationOptions) => number;
    hideNotification: (id: number) => void;
    removeAll: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const useNotification = (): NotificationContextValue => {
    const ctx = useContext(NotificationContext);
    if (!ctx) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return ctx;
};

interface ProviderProps {
    children: React.ReactNode;
}

export const NotificationProvider = ({ children }: ProviderProps) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const showNotification = useCallback(
        (message: string, severity: string = 'success', options: NotificationOptions = {}): number => {
            const id = Date.now() + Math.random();
            const autoHideDuration = options.autoHideDuration ?? 5000;
            setNotifications((prev) => [
                ...prev,
                { id, message, severity: severity as AlertSeverity, autoHideDuration },
            ]);
            return id;
        },
        []
    );

    const hideNotification = useCallback((id: number) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);

    const removeAll = useCallback(() => {
        setNotifications([]);
    }, []);

    return (
        <NotificationContext.Provider value={{ showNotification, hideNotification, removeAll }}>
            {children}
            {notifications.map((notif, index) => (
                <Snackbar
                    key={notif.id}
                    open={true}
                    autoHideDuration={notif.autoHideDuration}
                    onClose={() => hideNotification(notif.id)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    TransitionComponent={Slide}
                    TransitionProps={{
                        transformOrigin: { vertical: 'bottom', horizontal: 'right' },
                    } as any}
                    sx={{ bottom: `${index * 80 + 16}px !important` }}
                >
                    <Alert
                        severity={notif.severity}
                        onClose={() => hideNotification(notif.id)}
                        variant="filled"
                        sx={{ width: '100%' }}
                    >
                        {notif.message}
                    </Alert>
                </Snackbar>
            ))}
        </NotificationContext.Provider>
    );
};