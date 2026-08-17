import React, { createContext, useContext, useState, useCallback } from 'react';
import { Snackbar, Alert, Slide } from '@mui/material';

const NotificationContext = createContext();

export const useNotification = () => {
    const ctx = useContext(NotificationContext);
    if (!ctx) {
        throw new Error('useNotification must be used within a NotificationProvider');
    }
    return ctx;
};

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const showNotification = useCallback((message, severity = 'success', options = {}) => {
        const id = Date.now() + Math.random();
        const autoHideDuration = options.autoHideDuration ?? 5000;
        setNotifications((prev) => [...prev, { id, message, severity, autoHideDuration }]);
        return id;
    }, []);

    const hideNotification = useCallback((id) => {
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
                    }}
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
