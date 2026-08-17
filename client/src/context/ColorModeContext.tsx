import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';

type ColorMode = 'light' | 'dark';

interface ColorModeContextValue {
    mode: ColorMode;
    toggleColorMode: () => void;
    setMode: (mode: ColorMode) => void;
}

const ColorModeContext = createContext<ColorModeContextValue | undefined>(undefined);

export const useColorMode = (): ColorModeContextValue => {
    const ctx = useContext(ColorModeContext);
    if (!ctx) {
        throw new Error('useColorMode must be used within a ColorModeProvider');
    }
    return ctx;
};

interface ProviderProps {
    children: React.ReactNode;
}

export const ColorModeProvider = ({ children }: ProviderProps) => {
    const [mode, setMode] = useState<ColorMode>(() => {
        const saved = localStorage.getItem('themeMode');
        return (saved === 'dark' ? 'dark' : 'light') as ColorMode;
    });

    const toggleColorMode = useCallback(() => {
        setMode((prev) => {
            const next = prev === 'light' ? 'dark' : 'light';
            localStorage.setItem('themeMode', next);
            return next;
        });
    }, []);

    const value = useMemo<ColorModeContextValue>(
        () => ({ mode, toggleColorMode, setMode }),
        [mode, toggleColorMode]
    );

    return (
        <ColorModeContext.Provider value={value}>
            {children}
        </ColorModeContext.Provider>
    );
};