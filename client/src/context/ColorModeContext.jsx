import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';

const ColorModeContext = createContext();

export const useColorMode = () => {
    const ctx = useContext(ColorModeContext);
    if (!ctx) {
        throw new Error('useColorMode must be used within a ColorModeProvider');
    }
    return ctx;
};

export const ColorModeProvider = ({ children }) => {
    const [mode, setMode] = useState(() => {
        const saved = localStorage.getItem('themeMode');
        return saved || 'light';
    });

    const toggleColorMode = useCallback(() => {
        setMode((prev) => {
            const next = prev === 'light' ? 'dark' : 'light';
            localStorage.setItem('themeMode', next);
            return next;
        });
    }, []);

    const value = useMemo(
        () => ({ mode, toggleColorMode, setMode }),
        [mode, toggleColorMode]
    );

    return (
        <ColorModeContext.Provider value={value}>
            {children}
        </ColorModeContext.Provider>
    );
};
