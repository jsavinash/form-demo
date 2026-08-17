import { createTheme } from '@mui/material/styles';
import { amber, deepOrange, teal, blueGrey } from '@mui/material/colors';

const getDesignTokens = (mode: 'light' | 'dark') => ({
    palette: {
        mode,
        ...(mode === 'light'
            ? {
                // Palette for light mode
                primary: {
                    main: '#0d47a1',
                    light: '#547cb9',
                    dark: '#09256f',
                },
                secondary: {
                    main: '#e65100',
                    light: '#ff8a3d',
                    dark: '#ad3600',
                },
                background: {
                    default: '#f0f2f5',
                    paper: '#ffffff',
                },
                divider: '#e0e0e0',
            }
            : {
                // Palette for dark mode
                primary: {
                    main: '#90caf9',
                    light: '#c2f0ff',
                    dark: '#5d93c6',
                },
                secondary: {
                    main: '#ffb74d',
                    light: '#ffd783',
                    dark: '#ba7d20',
                },
                background: {
                    default: '#121212',
                    paper: '#1e1e1e',
                },
                divider: '#303030',
            }),
        info: {
            main: mode === 'light' ? '#0277bd' : '#81d4fa',
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h4: {
            fontWeight: 700,
            letterSpacing: '-0.5px',
        },
        h5: {
            fontWeight: 600,
        },
        h6: {
            fontWeight: 600,
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    ...(mode === 'light'
                        ? {
                            backgroundColor: '#f0f2f5',
                        }
                        : {
                            backgroundColor: '#121212',
                        }),
                    backgroundImage:
                        'linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    boxShadow: '0 2px 4px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.12)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.12)',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '8px 16px',
                    '@media (max-width: 600px)': {
                        padding: '6px 12px',
                        fontSize: '0.8125rem',
                    },
                },
                contained: {
                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                    '&:hover': {
                        boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
                    },
                },
                outlined: {
                    borderWidth: 2,
                    '&:hover': {
                        borderWidth: 2,
                    },
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    fontWeight: 600,
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: {
                    padding: '10px 14px',
                    '@media (max-width: 600px)': {
                        padding: '8px 10px',
                    },
                },
                head: {
                    fontWeight: 700,
                    backgroundColor: mode === 'dark' ? '#2d2d2d' : '#f5f5f5',
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    transition: 'background-color 0.15s ease',
                    '&:hover': {
                        backgroundColor: mode === 'dark' ? '#2a2a2a' : '#f5f5f5',
                    },
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    fontSize: '0.8rem',
                    fontWeight: 500,
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    '@media (max-width: 600px)': {
                        margin: 8,
                        maxWidth: 'calc(100% - 16px) !important',
                    },
                },
            },
        },
        MuiDialogActions: {
            styleOverrides: {
                root: {
                    '@media (max-width: 600px)': {
                        flexDirection: 'column',
                        alignItems: 'stretch',
                        gap: 8,
                        '& .MuiButton-root': {
                            width: '100%',
                        },
                    },
                },
            },
        },
        MuiAutocomplete: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
    },
});

const theme = {
    light: createTheme(getDesignTokens('light')),
    dark: createTheme(getDesignTokens('dark')),
};

export default theme;