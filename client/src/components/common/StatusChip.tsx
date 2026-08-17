import React from 'react';
import { Chip } from '@mui/material';
import { CloudOff, CloudDone, Sync } from '@mui/icons-material';

interface StatusChipProps {
    isOnline?: boolean;
    syncing?: boolean;
    pendingCount?: number;
    size?: 'small' | 'medium';
    showLabel?: boolean;
}

const StatusChip: React.FC<StatusChipProps> = ({
    isOnline = true,
    syncing = false,
    pendingCount = 0,
    size = 'small',
    showLabel = true,
}) => {
    if (syncing) {
        return (
            <Chip
                icon={<Sync sx={{ animation: 'spin 1s linear infinite' }} />}
                label={showLabel ? 'Syncing...' : ''}
                size={size}
                color="info"
                sx={{
                    '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' },
                    },
                }}
            />
        );
    }

    if (!isOnline) {
        return (
            <Chip
                icon={<CloudOff />}
                label={showLabel ? 'Offline' : ''}
                size={size}
                color="warning"
            />
        );
    }

    if (pendingCount > 0 && showLabel) {
        return (
            <Chip
                icon={<CloudDone />}
                label={`${pendingCount} pending`}
                size={size}
                color="warning"
            />
        );
    }

    return (
        <Chip
            icon={<CloudDone />}
            label={showLabel ? 'Online' : ''}
            size={size}
            color="success"
        />
    );
};

export default StatusChip;