import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Paper,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TextField,
    IconButton,
    Button,
    Box,
    Typography,
    Chip,
    CircularProgress,
    InputAdornment,
    LinearProgress,
    Tooltip,
    TableSortLabel,
    Skeleton,
    Card,
    CardContent,
    CardActions,
    Divider,
    useMediaQuery,
    useTheme,
    Grid,
} from '@mui/material';
import {
    Cancel,
    Edit,
    Delete,
    CloudOff,
    PhotoLibrary,
    Refresh,
    Add,
    LocationOn,
    Person,
    CalendarToday,
    Description,
} from '@mui/icons-material';
import { observationsApi } from '../services/api';
import { getPendingQueueItems, getQueueCount, removeFromOfflineQueue } from '../services/offlineQueue';
import { loadDraftFromStorage } from '../services/draftService';
import useOnlineStatus from '../hooks/useOnlineStatus';
import { useNotification } from '../context/NotificationContext';
import EmptyState from './common/EmptyState';
import ConfirmDialog from './common/ConfirmDialog';

const TrialObservationList = ({ onEdit, onCreate, reloadKey }) => {
    const [observations, setObservations] = useState([]);
    const [filters, setFilters] = useState({
        days: '3',
        user: '',
        trialGroup: '',
        location: '',
        objective: '',
        date: '',
    });
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [total, setTotal] = useState(0);
    const [sortBy, setSortBy] = useState('trialDate');
    const [sortOrder, setSortOrder] = useState('desc');
    const [pendingCount, setPendingCount] = useState(0);
    const [syncing, setSyncing] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const isOnline = useOnlineStatus();
    const { showNotification } = useNotification();
    const scrollRef = useRef(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    // ---- Fetch observations ----
    const fetchObservations = useCallback(
        async (reset = false) => {
            if (loading) return;
            setLoading(true);

            const nextPage = reset ? 1 : page;
            const params = {
                page: nextPage,
                limit: 20,
                days: filters.days || undefined,
                user: filters.user || undefined,
                trialGroup: filters.trialGroup || undefined,
                location: filters.location || undefined,
                objective: filters.objective || undefined,
                date: filters.date || undefined,
                sortBy,
                sortOrder,
            };

            try {
                const data = await observationsApi.getAll(params);
                if (reset) {
                    setObservations(data.data || []);
                } else {
                    setObservations((prev) => [...prev, ...(data.data || [])]);
                }
                setTotal(data.total || 0);
                setHasMore(data.hasMore || false);
                setPage(nextPage + 1);
            } catch (err) {
                console.error('Failed to fetch observations:', err);
                showNotification('Failed to load observations', 'error');
            } finally {
                setLoading(false);
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        },
        [page, filters, sortBy, sortOrder, loading]
    );

    // ---- Initial load + reload on filter/sort change ----
    useEffect(() => {
        setPage(1);
        fetchObservations(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(filters), sortBy, sortOrder, reloadKey]);

    // ---- Pending offline queue count ----
    useEffect(() => {
        setPendingCount(getQueueCount());
    }, [isOnline, reloadKey]);

    // ---- Sync pending offline observations when back online ----
    const syncOfflineData = useCallback(async () => {
        const pending = getPendingQueueItems();
        if (pending.length === 0) return;

        setSyncing(true);
        try {
            const result = await observationsApi.sync(pending);
            console.log('Sync result:', result);

            if (result && result.results) {
                result.results.forEach((r) => {
                    if (r.status === 'created' || r.status === 'updated') {
                        removeFromOfflineQueue(r.clientId);
                    }
                });
            }

            setPendingCount(getQueueCount());
            showNotification('Offline data synced successfully', 'success');
            fetchObservations(true);
        } catch (err) {
            console.error('Sync failed:', err);
            showNotification('Sync failed. Will retry later.', 'error');
        } finally {
            setSyncing(false);
        }
    }, [showNotification]);

    // Auto-sync when coming back online
    useEffect(() => {
        if (isOnline && pendingCount > 0) {
            syncOfflineData();
        }
    }, [isOnline, pendingCount, syncOfflineData]);

    // ---- Check for recovered draft ----
    useEffect(() => {
        const draft = loadDraftFromStorage();
        if (draft && draft.trialGroupId && draft.location) {
            showNotification(
                'You have an unsaved draft. Open the form and click "Load Draft" to resume.',
                'warning',
                { autoHideDuration: 10000 }
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ---- Handlers ----
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const clearFilter = (name) => {
        setFilters((prev) => ({ ...prev, [name]: '' }));
    };

    const handleScroll = () => {
        const el = scrollRef.current;
        if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 50 && hasMore && !loading) {
            fetchObservations();
        }
    };

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };

    const handleDeleteClick = (observation) => {
        setDeleteTarget(observation);
    };

    const handleDeleteConfirm = async () => {
        if (!deleteTarget) return;
        try {
            await observationsApi.delete(deleteTarget._id);
            setObservations((prev) => prev.filter((o) => o._id !== deleteTarget._id));
            showNotification('Observation deleted', 'success');
        } catch (err) {
            showNotification('Failed to delete observation', 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleRefresh = () => {
        setPage(1);
        fetchObservations(true);
    };

    const hasFilters = Object.values(filters).some((f) => f);

    const clearAllFilters = () => {
        setFilters({ days: '3', user: '', trialGroup: '', location: '', objective: '', date: '' });
    };

    const getFileCount = (obs) => {
        return (obs.images?.length || 0) + (obs.videos?.length || 0) + (obs.processFiles?.length || 0);
    };

    // ---- Mobile/Tablet Card View ----
    const renderCardView = () => (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {observations.length === 0 && loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                    <Card key={`skeleton-${i}`} elevation={1}>
                        <CardContent>
                            <Skeleton variant="text" width="60%" />
                            <Skeleton variant="text" width="40%" />
                            <Skeleton variant="text" width="80%" />
                        </CardContent>
                    </Card>
                ))
            ) : observations.length === 0 && !loading ? (
                <Paper elevation={1} sx={{ borderRadius: 2 }}>
                    <EmptyState
                        title="No observations found"
                        description={hasFilters
                            ? 'Try adjusting your filters.'
                            : 'No trial observations have been recorded yet.'}
                        actionLabel={hasFilters ? 'Clear Filters' : 'Create New'}
                        onAction={hasFilters ? clearAllFilters : onCreate}
                    />
                </Paper>
            ) : (
                observations.map((obs) => (
                    <Card key={obs._id} elevation={1} sx={{ borderRadius: 2 }}>
                        <CardContent sx={{ pb: 1 }}>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight={600} color="text.primary">
                                        {obs.trialGroupName || '-'}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Trial: {obs.threeDigitTrial || '-'}
                                    </Typography>
                                </Box>
                                <Chip
                                    label={obs.status || '-'}
                                    size="small"
                                    color={obs.status === 'submitted' ? 'success' : 'default'}
                                    variant={obs.status === 'submitted' ? 'filled' : 'outlined'}
                                />
                            </Box>

                            <Divider sx={{ my: 1 }} />

                            <Box display="flex" flexDirection="column" gap={0.75}>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <Person fontSize="small" color="action" />
                                    <Typography variant="body2">{obs.user || '-'}</Typography>
                                </Box>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <LocationOn fontSize="small" color="action" />
                                    <Typography variant="body2">{obs.location || '-'}</Typography>
                                </Box>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <CalendarToday fontSize="small" color="action" />
                                    <Typography variant="body2">{formatDate(obs.trialDate)}</Typography>
                                </Box>
                                {obs.observation && (
                                    <Box display="flex" alignItems="flex-start" gap={1}>
                                        <Description fontSize="small" color="action" sx={{ mt: 0.25 }} />
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            {obs.observation}
                                        </Typography>
                                    </Box>
                                )}
                                {getFileCount(obs) > 0 && (
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <PhotoLibrary fontSize="small" color="primary" />
                                        <Typography variant="caption" color="text.secondary">
                                            {obs.images?.length || 0} img, {obs.videos?.length || 0} vid, {obs.processFiles?.length || 0} file
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </CardContent>
                        <CardActions sx={{ px: 2, pb: 1.5, justifyContent: 'flex-end' }}>
                            <Tooltip title="Edit">
                                <IconButton size="small" color="primary" onClick={() => onEdit(obs)}>
                                    <Edit fontSize="small" />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                                <IconButton size="small" color="error" onClick={() => handleDeleteClick(obs)}>
                                    <Delete fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </CardActions>
                    </Card>
                ))
            )}
        </Box>
    );

    // ---- Desktop Table View ----
    const renderTableView = () => (
        <Paper
            elevation={1}
            sx={{ overflow: 'auto', maxHeight: '70vh', borderRadius: 2 }}
            ref={scrollRef}
            onScroll={handleScroll}
        >
            <Table size="small" stickyHeader>
                <TableHead>
                    <TableRow>
                        <TableCell />
                        <TableCell align="center">User</TableCell>
                        <TableCell>
                            <TableSortLabel
                                active={sortBy === 'trialGroupName'}
                                direction={sortOrder}
                                onClick={() => handleSort('trialGroupName')}
                            >
                                Trial Group
                            </TableSortLabel>
                        </TableCell>
                        <TableCell>
                            <TableSortLabel
                                active={sortBy === 'threeDigitTrial'}
                                direction={sortOrder}
                                onClick={() => handleSort('threeDigitTrial')}
                            >
                                Three Digit Trial
                            </TableSortLabel>
                        </TableCell>
                        <TableCell>
                            <TableSortLabel
                                active={sortBy === 'location'}
                                direction={sortOrder}
                                onClick={() => handleSort('location')}
                            >
                                Location
                            </TableSortLabel>
                        </TableCell>
                        <TableCell align="center">Files</TableCell>
                        <TableCell>Observation</TableCell>
                        <TableCell>
                            <TableSortLabel
                                active={sortBy === 'trialDate'}
                                direction={sortOrder}
                                onClick={() => handleSort('trialDate')}
                            >
                                Trial Date & Time
                            </TableSortLabel>
                        </TableCell>
                        <TableCell>Action</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {observations.length === 0 && loading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={`skeleton-${i}`}>
                                {Array.from({ length: 9 }).map((_, j) => (
                                    <TableCell key={j}>
                                        <Skeleton variant="text" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : observations.length === 0 && !loading ? (
                        <TableRow>
                            <TableCell colSpan={9}>
                                <EmptyState
                                    title="No observations found"
                                    description={hasFilters
                                        ? 'Try adjusting your filters.'
                                        : 'No trial observations have been recorded yet.'}
                                    actionLabel={hasFilters ? 'Clear Filters' : 'Create New'}
                                    onAction={hasFilters ? clearAllFilters : onCreate}
                                />
                            </TableCell>
                        </TableRow>
                    ) : (
                        observations.map((obs) => (
                            <TableRow key={obs._id} hover>
                                <TableCell>
                                    <Chip
                                        label={obs.status || '-'}
                                        size="small"
                                        color={obs.status === 'submitted' ? 'success' : 'default'}
                                        variant={obs.status === 'submitted' ? 'filled' : 'outlined'}
                                    />
                                </TableCell>
                                <TableCell align="center">
                                    <Chip label={obs.user || '-'} size="small" variant="outlined" />
                                </TableCell>
                                <TableCell>{obs.trialGroupName || '-'}</TableCell>
                                <TableCell>{obs.threeDigitTrial || '-'}</TableCell>
                                <TableCell>
                                    <Chip label={obs.location || '-'} size="small" color="primary" variant="outlined" />
                                </TableCell>
                                <TableCell align="center">
                                    {getFileCount(obs) > 0 && (
                                        <Tooltip
                                            title={`${obs.images?.length || 0} img, ${obs.videos?.length || 0} vid, ${obs.processFiles?.length || 0} file`}
                                        >
                                            <PhotoLibrary fontSize="small" color="primary" />
                                        </Tooltip>
                                    )}
                                </TableCell>
                                <TableCell sx={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    <Tooltip title={obs.observation || ''}>
                                        <span>{obs.observation || '-'}</span>
                                    </Tooltip>
                                </TableCell>
                                <TableCell>{formatDate(obs.trialDate)}</TableCell>
                                <TableCell>
                                    <Tooltip title="Edit">
                                        <IconButton size="small" color="primary" onClick={() => onEdit(obs)}>
                                            <Edit fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Delete">
                                        <IconButton size="small" color="error" onClick={() => handleDeleteClick(obs)}>
                                            <Delete fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            {loading && (
                <Box display="flex" justifyContent="center" p={2}>
                    <CircularProgress size={24} />
                </Box>
            )}
            {!hasMore && observations.length > 0 && !loading && (
                <Box textAlign="center" p={1}>
                    <Typography variant="caption" color="text.secondary">
                        End of list
                    </Typography>
                </Box>
            )}
        </Paper>
    );

    return (
        <Box>
            {/* Header */}
            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={2}
                flexDirection={{ xs: 'column', sm: 'row' }}
                gap={{ xs: 1, sm: 0 }}
            >
                <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
                    <Typography variant={isMobile ? 'h6' : 'h5'} color="text.primary">
                        Trial Observations
                    </Typography>
                    {total > 0 && (
                        <Chip label={`${total} total`} size="small" variant="outlined" />
                    )}
                    <Tooltip title="Refresh data">
                        <span>
                            <IconButton size="small" onClick={handleRefresh} disabled={loading}>
                                <Refresh fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={onCreate}
                    startIcon={<Add />}
                    fullWidth={isMobile}
                    sx={{ maxWidth: { xs: '100%', sm: 'auto' } }}
                >
                    Create New
                </Button>
            </Box>

            {/* Sync Progress */}
            {syncing && <LinearProgress sx={{ mb: 2 }} />}

            {/* Offline Warning */}
            {!isOnline && (
                <Paper elevation={1} sx={{ mb: 2, p: 2, backgroundColor: 'warning.light', color: 'warning.contrast' }}>
                    <Box display="flex" alignItems="center" gap={1}>
                        <CloudOff />
                        <Typography variant="body2">
                            You are offline. New submissions will be saved locally and synced when you reconnect.
                        </Typography>
                    </Box>
                </Paper>
            )}

            {/* Filter Bar */}
            <Paper elevation={1} sx={{ mb: 2, p: 2, borderRadius: 2 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={6} sm={4} md={2}>
                        <TextField
                            label="+/- Days"
                            name="days"
                            type="number"
                            size="small"
                            value={filters.days}
                            onChange={handleFilterChange}
                            fullWidth
                            InputProps={{
                                startAdornment: <InputAdornment position="start">±</InputAdornment>,
                            }}
                        />
                    </Grid>
                    {[
                        { name: 'user', label: 'Search User' },
                        { name: 'trialGroup', label: 'Search Trial Group' },
                        { name: 'location', label: 'Search Location' },
                        { name: 'objective', label: 'Search Objective' },
                        { name: 'date', label: 'Search Date' },
                    ].map(({ name, label }) => (
                        <Grid item xs={6} sm={4} md={2} key={name}>
                            <TextField
                                label={label}
                                name={name}
                                size="small"
                                value={filters[name]}
                                onChange={handleFilterChange}
                                fullWidth
                                InputProps={{
                                    endAdornment: filters[name] && (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => clearFilter(name)}>
                                                <Cancel fontSize="small" />
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>
                    ))}
                </Grid>
            </Paper>

            {/* Content: Cards on mobile/tablet, Table on desktop */}
            {isMobile || isTablet ? renderCardView() : renderTableView()}

            {/* Delete Confirmation */}
            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Observation?"
                message="This action cannot be undone. The observation and its data will be permanently removed."
                confirmText="Delete"
                severity="error"
            />
        </Box>
    );
};

export default TrialObservationList;