import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import theme from './theme';
import { ColorModeProvider, useColorMode } from './context/ColorModeContext';
import { NotificationProvider } from './context/NotificationContext';

const Root = () => {
    const { mode } = useColorMode();
    return (
        <ThemeProvider theme={theme[mode]}>
            <CssBaseline />
            <NotificationProvider>
                <App />
            </NotificationProvider>
        </ThemeProvider>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <ColorModeProvider>
            <Root />
        </ColorModeProvider>
    </React.StrictMode>
);
