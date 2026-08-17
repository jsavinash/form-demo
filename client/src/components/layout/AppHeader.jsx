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
} from '@mui/material';
import {
    Menu,
    Brightness4,
    Brightness7,
    Close,
} from '@mui/icons-material';
import StatusChip from '../common/StatusChip';
import { useColorMode } from '../../context/ColorModeContext';

const AppHeader = ({ user, onSignOut, pendingCount }) => {
    const { mode, toggleColorMode } = useColorMode();

    return (
        <AppBar position="fixed" color="primary" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
            <Toolbar>
                <IconButton
                    size="large"
                    edge="start"
                    color="inherit"
                    aria-label="menu"
                    sx={{ mr: 1 }}
                >
                    <Menu />
                </IconButton>

                <Breadcrumbs aria-label="breadcrumb" separator="›" sx={{ color: 'white' }}>
                    <Link href="/" color="inherit" underline="hover">
                        Home
                    </Link>
                    <Typography color="inherit">Trial Observation</Typography>
                </Breadcrumbs>

                <Typography variant="h6" sx={{ ml: 3, flexGrow: 1, fontWeight: 600 }}>
                    Pilot Plant Instant Insight
                </Typography>

                <Box display="flex" alignItems="center" gap={1.5}>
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

                    {/* User Info */}
                    <Chip
                        label={`${user?.name || 'Guest'}, ${user?.location || ''}, ${user?.type || ''}`}
                        size="small"
                        variant="outlined"
                        sx={{
                            color: 'inherit',
                            borderColor: 'rgba(255,255,255,0.4)',
                            backgroundColor: 'rgba(255,255,255,0.1)',
                        }}
                    />

                    {/* Pending Sync Indicator */}
                    {pendingCount > 0 && (
                        <StatusChip
                            isOnline={true}
                            pendingCount={pendingCount}
                        />
                    )}

                    {/* Sign Out */}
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
                </Box>
            </Toolbar>
        </AppBar>
    );
};

export default AppHeader;
