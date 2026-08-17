import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Enhanced online status hook with:
 * - Connection state tracking
 * - Reconnection detection (ping + retry)
 * - Grace period for flaky connections
 */
const useOnlineStatus = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [isInternetReachable, setIsInternetReachable] = useState(navigator.onLine);
    const [checkingConnection, setCheckingConnection] = useState(false);
    const checkIntervalRef = useRef(null);
    const timeoutRef = useRef(null);

    // Verify actual internet connectivity by making a lightweight request
    const checkInternetConnectivity = useCallback(async () => {
        if (!navigator.onLine) {
            setIsInternetReachable(false);
            return false;
        }

        setCheckingConnection(true);
        try {
            // Use a small image with cache-busting to detect actual connectivity
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const response = await fetch(
                `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/health?_=${Date.now()}`,
                {
                    method: 'GET',
                    cache: 'no-cache',
                    signal: controller.signal,
                }
            );

            clearTimeout(timeoutId);
            const isReachable = response.ok;
            setIsInternetReachable(isReachable);
            return isReachable;
        } catch {
            setIsInternetReachable(false);
            return false;
        } finally {
            setCheckingConnection(false);
        }
    }, []);

    // Handle online event - verify actual connectivity with a retry
    const handleOnline = useCallback(async () => {
        setIsOnline(true);
        // Verify real internet connection
        const reachable = await checkInternetConnectivity();
        if (!reachable) {
            // Set a retry interval for up to 3 attempts
            let attempts = 0;
            const maxAttempts = 3;
            const interval = setInterval(async () => {
                attempts++;
                const result = await checkInternetConnectivity();
                if (result || attempts >= maxAttempts) {
                    clearInterval(interval);
                    if (!result) {
                        setIsOnline(false);
                    }
                }
            }, 2000);
            timeoutRef.current = setTimeout(() => clearInterval(interval), 10000);
        }
    }, [checkInternetConnectivity]);

    // Handle offline event
    const handleOffline = useCallback(() => {
        setIsOnline(false);
        setIsInternetReachable(false);
    }, []);

    useEffect(() => {
        const handleOnlineEvent = () => handleOnline();
        const handleOfflineEvent = () => handleOffline();

        window.addEventListener('online', handleOnlineEvent);
        window.addEventListener('offline', handleOfflineEvent);

        // Initial connectivity check
        checkInternetConnectivity();

        // Periodic connectivity check (every 30 seconds) to detect flaky connections
        checkIntervalRef.current = setInterval(checkInternetConnectivity, 30000);

        return () => {
            window.removeEventListener('online', handleOnlineEvent);
            window.removeEventListener('offline', handleOfflineEvent);
            if (checkIntervalRef.current) {
                clearInterval(checkIntervalRef.current);
            }
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [handleOnline, handleOffline, checkInternetConnectivity]);

    return isOnline;
};

export default useOnlineStatus;
