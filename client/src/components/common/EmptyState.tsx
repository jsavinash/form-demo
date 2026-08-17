import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Inbox } from '@mui/icons-material';

/**
 * EmptyState - Visual placeholder for when there's no data
 */
interface EmptyStateProps {
    title?: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
    icon?: React.ElementType;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    title = 'No data found',
    description = 'There are no records to display.',
    actionLabel,
    onAction,
    icon: Icon = Inbox,
}) => {
    return (
        <Box
            sx={{
                textAlign: 'center',
                py: 6,
                px: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
            }}
        >
            <Box
                sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    backgroundColor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <Icon sx={{ fontSize: 40, color: 'text.secondary' }} />
            </Box>
            <Typography variant="h6" color="text.primary" fontWeight={600}>
                {title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 360, textAlign: 'center' }}>
                {description}
            </Typography>
            {actionLabel && onAction && (
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={Icon === Inbox ? null : <Icon />}
                    onClick={onAction}
                >
                    {actionLabel}
                </Button>
            )}
        </Box>
    );
};

export default EmptyState;