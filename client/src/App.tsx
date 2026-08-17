import React, { useState, useEffect } from 'react';
import { Box, Alert } from '@mui/material';
import TrialObservationList from './components/TrialObservationList';
import TrialObservationForm from './components/TrialObservationForm';
import AppHeader from './components/layout/AppHeader';
import useOnlineStatus from './hooks/useOnlineStatus';
import { authApi } from './services/api';
import { getQueueCount } from './services/offlineQueue';
import { User } from './types';

function App() {
    const [formOpen, setFormOpen] = useState(false);
    const [editingObservation, setEditingObservation] = useState<any>(null);
    const [currentUser] = useState<User>(() => {
        return (
            authApi.getCurrentUser() || {
                name: 'Avinash',
                location: 'US-St. Louis',
                type: 'External',
            }
        );
    });
    const [reloadKey, setReloadKey] = useState(0);
    const [pendingCount, setPendingCount] = useState(0);
    const isOnline = useOnlineStatus();

    // Poll pending count
    useEffect(() => {
        const updatePending = () => setPendingCount(getQueueCount());
        updatePending();
        const interval = setInterval(updatePending, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleCreateNew = () => {
        setEditingObservation(null);
        setFormOpen(true);
    };

    const handleEdit = (observation: any) => {
        setEditingObservation(observation);
        setFormOpen(true);
    };

    const handleFormClose = () => {
        setFormOpen(false);
        setEditingObservation(null);
    };

    const handleSaved = () => {
        setReloadKey((prev) => prev + 1);
        handleFormClose();
    };

    const handleSignOut = () => {
        authApi.logout();
        window.location.reload();
    };

    return (
        <Box sx={{ flexGrow: 1, minHeight: '100vh' }}>
            {/* Top AppBar */}
            <AppHeader
                user={currentUser}
                onSignOut={handleSignOut}
                pendingCount={pendingCount}
            />

            {/* Main Content */}
            <Box component="main" sx={{ pt: { xs: 8, sm: 10 }, px: { xs: 1.5, sm: 2, md: 3 }, pb: 4 }}>
                {!isOnline && (
                    <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
                        You are offline. Submit will save locally and auto-sync when connection is restored.
                    </Alert>
                )}

                <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
                    <TrialObservationList
                        onEdit={handleEdit}
                        onCreate={handleCreateNew}
                        reloadKey={reloadKey}
                    />
                </Box>
            </Box>

            {/* Form Dialog */}
            <TrialObservationForm
                open={formOpen}
                onClose={handleFormClose}
                onSaved={handleSaved}
                editingObservation={editingObservation}
            />
        </Box>
    );
}

export default App;