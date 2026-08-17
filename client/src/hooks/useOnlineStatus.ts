import { useState, useEffect, useCallback, useRef } from 'react';

const useOnlineStatus = (): boolean => {
    const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
    const [isInternetReachable, setIsInternetReachable] = useState<boolean>(navigator.onLine);
    const [checkingConnection, setCheckingConnection] = useState(false);
    const checkIntervalRef = useRef<any>(null);
    const timeoutRef = useRef<any>(null);

    const checkInternetConnectivity = useCallback(async (): Promise<boolean> => {
        if (!navigator.onLine) {
            setIsInternetReachable(false);
            return false;
        }

        setCheckingConnection(true);
        try {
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

    const handleOnline = useCallback(async () => {
        setIsOnline(true);
        const reachable = await checkInternetConnectivity();
        if (!reachable) {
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

    const handleOffline = useCallback(() => {
        setIsOnline(false);
        setIsInternetReachable(false);
    }, []);

    useEffect(() => {
        const handleOnlineEvent = () => handleOnline();
        const handleOfflineEvent = () => handleOffline();

        window.addEventListener('online', handleOnlineEvent);
        window.addEventListener('offline', handleOfflineEvent);

        checkInternetConnectivity();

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