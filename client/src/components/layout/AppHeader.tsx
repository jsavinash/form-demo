import React from 'react';
import {
    AppBar,
    Toolbar,
    IconButton,
    Typography,
    Breadcrumbs,
    Link,
    Box,
    Button,
    Chip,
    Tooltip,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import {
    Menu,
    Brightness4,
    Brightness7,
    Logout,
} from '@mui/icons-material';
import StatusChip from '../common/StatusChip';
import { useColorMode } from '../../context/ColorModeContext';
import { User } from '../../types';

interface AppHeaderProps {
    user: User;
    onSignOut: () => void;
    pendingCount: number;
}

const AppHeader: React.FC<AppHeaderProps> = ({ user, onSignOut, pendingCount }) => {
    const { mode, toggleColorMode } = useColorMode();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <AppBar position="fixed" color="primary" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
            <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1, sm: 2 } }}>
                <IconButton
                    size="large"
                    edge="start"
                    color="inherit"
                    aria-label="menu"
                    sx={{ mr: { xs: 0.5, sm: 1 } }}
                >
                    <Menu />
                </IconButton>

                {/* Breadcrumbs - hidden on mobile */}
                {!isMobile && (
                    <Breadcrumbs aria-label="breadcrumb" separator="›" sx={{ color: 'white', display: { xs: 'none', sm: 'flex' } }}>
                        <Link href="/" color="inherit" underline="hover">
                            Home
                        </Link>
                        <Typography color="inherit">Trial Observation</Typography>
                    </Breadcrumbs>
                )}

                <Typography
                    variant={isMobile ? 'subtitle1' : 'h6'}
                    sx={{
                        ml: { xs: 1, sm: 3 },
                        flexGrow: 1,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontSize: { xs: '0.95rem', sm: '1.25rem' },
                    }}
                >
                    {isMobile ? 'Pilot Plant' : 'Pilot Plant Instant Insight'}
                </Typography>

                <Box display="flex" alignItems="center" gap={{ xs: 0.5, sm: 1.5 }}>
                    {/* Dark Mode Toggle */}
                    <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
                        <IconButton
                            size="small"
                            color="inherit"
                            onClick={toggleColorMode}
                            sx={{
                                backgroundColor: 'rgba(255,255,255,0.15)',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.25)',
                                },
                            }}
                        >
                            {mode === 'light' ? <Brightness4 /> : <Brightness7 />}
                        </IconButton>
                    </Tooltip>

                    {/* User Info - compact on mobile, full on desktop */}
                    {!isMobile && (
                        <Chip
                            label={`${user?.name || 'Guest'}, ${user?.location || ''}, ${user?.type || ''}`}
                            size="small"
                            variant="outlined"
                            sx={{
                                color: 'inherit',
                                borderColor: 'rgba(255,255,255,0.4)',
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                display: { xs: 'none', sm: 'flex' },
                            }}
                        />
                    )}

                    {/* Pending Sync Indicator */}
                    {pendingCount > 0 && (
                        <StatusChip
                            isOnline={true}
                            pendingCount={pendingCount}
                        />
                    )}

                    {/* Sign Out - icon on mobile, button on desktop */}
                    {isMobile ? (
                        <Tooltip title="Sign Out">
                            <IconButton
                                color="inherit"
                                onClick={onSignOut}
                                size="small"
                                sx={{
                                    border: '1px solid rgba(255,255,255,0.5)',
                                    '&:hover': {
                                        borderColor: 'white',
                                        backgroundColor: 'rgba(255,255,255,0.1)',
                                    },
                                }}
                            >
                                <Logout fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    ) : (
                        <Button
                            color="inherit"
                            onClick={onSignOut}
                            variant="outlined"
                            size="small"
                            sx={{
                                borderColor: 'rgba(255,255,255,0.5)',
                                '&:hover': {
                                    borderColor: 'white',
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                },
                            }}
                        >
                            Sign Out
                        </Button>
                    )}
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default AppHeader;