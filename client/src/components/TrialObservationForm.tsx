import React, { useState, useEffect, useCallback } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button,
    FormControlLabel, Checkbox, Box, Typography, Grid, IconButton,
    CircularProgress, useMediaQuery, useTheme,
} from '@mui/material';
import { Cancel, CloudSync, Close } from '@mui/icons-material';
import { trialGroupsApi, observationsApi } from '../services/api';
import { saveDraftToStorage, restoreDraft } from '../services/draftService';
import { addToOfflineQueue } from '../services/offlineQueue';
import useOnlineStatus from '../hooks/useOnlineStatus';
import { useNotification } from '../context/NotificationContext';
import FileUploader from './common/FileUploader';
import StatusChip from './common/StatusChip';
import TrialGroupSelector from './observation-form/TrialGroupSelector';
import LabMeasurements from './observation-form/LabMeasurements';
import LocationSelector from './observation-form/LocationSelector';
import DraftActions from './observation-form/DraftActions';
import { Observation, TrialGroup } from '../types';

interface TrialObservationFormProps {
    open: boolean;
    onClose: () => void;
    onSaved: () => void;
    editingObservation: Observation | null;
}

const INITIAL_STATE = {
    trialGroupId: '',
    trialGroupName: '',
    threeDigitTrial: '',
    days: 3,
    location: '',
    observation: '',
    measurements: {
        waterActivity: '', uncoatedBushelWt: '', coatedBushelWt: '', protein: '',
        moisture: '', fat: '', pfg: '', hammermillScreen: '', d10: '', d50: '',
        d90: '', mofCalc: '', mofRotap: '',
    },
    showImagePreview: true,
    showVideoPreview: true,
    images: [] as any[],
    videos: [] as any[],
    processFiles: [] as any[],
};

type FormState = typeof INITIAL_STATE;

const TrialObservationForm: React.FC<TrialObservationFormProps> = ({
    open, onClose, onSaved, editingObservation,
}) => {
    const [form, setForm] = useState<FormState>(INITIAL_STATE);
    const [trialGroups, setTrialGroups] = useState<TrialGroup[]>([]);
    const [trials, setTrials] = useState<any[]>([]);
    const [saving, setSaving] = useState(false);
    const isOnline = useOnlineStatus();
    const { showNotification } = useNotification();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        if (open) fetchTrialGroups();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    useEffect(() => {
        if (editingObservation) {
            const m: any = editingObservation.measurements || {};
            setForm({
                trialGroupId: (editingObservation.trialGroupId as any)?._id || (editingObservation.trialGroupId as any) || '',
                trialGroupName: editingObservation.trialGroupName || '',
                threeDigitTrial: editingObservation.threeDigitTrial || '',
                days: 3,
                location: editingObservation.location || '',
                observation: editingObservation.observation || '',
                measurements: {
                    waterActivity: m.waterActivity ?? '', uncoatedBushelWt: m.uncoatedBushelWt ?? '',
                    coatedBushelWt: m.coatedBushelWt ?? '', protein: m.protein ?? '',
                    moisture: m.moisture ?? '', fat: m.fat ?? '', pfg: m.pfg ?? '',
                    hammermillScreen: m.hammermillScreen ?? '', d10: m.d10 ?? '',
                    d50: m.d50 ?? '', d90: m.d90 ?? '', mofCalc: m.mofCalc ?? '',
                    mofRotap: m.mofRotap ?? '',
                },
                showImagePreview: true,
                showVideoPreview: true,
                images: editingObservation.images || [],
                videos: editingObservation.videos || [],
                processFiles: editingObservation.processFiles || [],
            });
            if ((editingObservation.trialGroupId as any)?._id) {
                fetchTrials((editingObservation.trialGroupId as any)._id);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editingObservation]);

    const fetchTrialGroups = async () => {
        try {
            const data = await trialGroupsApi.getAll();
            setTrialGroups(data);
        } catch (err) {
            console.error('Failed to fetch trial groups:', err);
            showNotification('Failed to load trial groups', 'error');
        }
    };

    const fetchTrials = async (groupId: string) => {
        try {
            const group = trialGroups.find((g) => g._id === groupId);
            if (group) setTrials(group.trials || []);
        } catch (err) {
            console.error('Failed to fetch trials:', err);
            setTrials([]);
        }
    };

    const handleCreateTrialGroup = async (data: { name: string; objective?: string; trials: any[] }) => {
        try {
            const newGroup = await trialGroupsApi.create(data);
            setTrialGroups((prev) => [...prev, newGroup]);
            setTrials(newGroup.trials || []);
            updateForm({
                trialGroupId: newGroup._id,
                trialGroupName: newGroup.name,
                threeDigitTrial: '',
            });
            showNotification('Trial group created successfully', 'success');
            return newGroup;
        } catch (err: any) {
            console.error('Failed to create trial group:', err);
            showNotification('Failed to create trial group: ' + err.message, 'error');
            throw err;
        }
    };

    const updateForm = useCallback((updates: Partial<FormState>) => {
        setForm((prev) => ({ ...prev, ...updates }));
    }, []);

    const calculateMof = (d10?: string, d50?: string, d90?: string): string => {
        if (!d10 || !d50 || !d90) return '';
        const values = [Number(d10), Number(d50), Number(d90)].filter((v) => !isNaN(v));
        if (values.length < 3) return '';
        return ((values[0] + values[1] + values[2]) / 3 / 1000).toFixed(3);
    };

    const updateMeasurements = useCallback(
        (name: string, value: string) => {
            setForm((prev) => ({
                ...prev,
                measurements: { ...prev.measurements, [name]: value },
            }));
            if (['d10', 'd50', 'd90'].includes(name)) {
                const m = { ...form.measurements, [name]: value };
                const calc = calculateMof(m.d10, m.d50, m.d90);
                setForm((prev) => ({
                    ...prev,
                    measurements: { ...prev.measurements, mofCalc: calc },
                }));
            }
        },
        [form.measurements]
    );

    const buildPayload = () => ({
        user: 'Avinash',
        trialGroupId: form.trialGroupId,
        trialGroupName: form.trialGroupName,
        threeDigitTrial: form.threeDigitTrial,
        location: form.location,
        observation: form.observation,
        measurements: Object.fromEntries(
            Object.entries(form.measurements).filter(
                ([_, v]) => v !== '' && v !== null && v !== undefined
            )
        ),
        trialDate: new Date().toISOString(),
        status: 'submitted',
        clientId: editingObservation?._id || `client-${Date.now()}`,
    });

    const handleSubmit = async () => {
        if (!form.trialGroupId || !form.location) {
            showNotification('Trial Group and Location are required', 'error');
            return;
        }
        setSaving(true);
        const payload = buildPayload();
        try {
            if (isOnline) {
                if (editingObservation) {
                    await observationsApi.update(editingObservation._id!, payload);
                } else {
                    await observationsApi.create(payload);
                }
                showNotification('Observation saved successfully', 'success');
                saveDraftToStorage(null);
                onSaved();
                resetForm();
            } else {
                addToOfflineQueue(payload);
                showNotification('You are offline. Observation saved locally and will sync when back online.', 'warning');
                saveDraftToStorage(payload);
                onSaved();
                resetForm();
            }
        } catch (err) {
            console.error('Failed to save observation:', err);
            showNotification('Failed to save observation', 'error');
        } finally {
            setSaving(false);
        }
    };

    const resetForm = () => {
        setForm(INITIAL_STATE);
        setTrials([]);
    };

    const handleClose = () => {
        if (saving) return;
        onClose();
        resetForm();
    };

    const handleDraftLoaded = (draft: any) => {
        const restored = restoreDraft(draft) || draft;
        setForm((prev) => ({
            ...prev,
            ...restored,
            measurements: { ...prev.measurements, ...(restored.measurements || {}) },
        }));
        if (restored.trialGroupId) fetchTrials(restored.trialGroupId);
    };

    const mofCalc = calculateMof(form.measurements.d10, form.measurements.d50, form.measurements.d90);

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth fullScreen={isMobile} scroll="paper">
            <DialogTitle
                sx={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    borderBottom: '1px solid', borderColor: 'divider', pb: 1.5,
                }}
            >
                <Typography variant="h6" fontWeight={600}>
                    {editingObservation ? 'Edit Trial Observation' : 'Create Trial Observation'}
                </Typography>
                <IconButton onClick={handleClose} size="small" disabled={saving} aria-label="close">
                    <Close />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                <Box mb={2}>
                    <StatusChip isOnline={isOnline} />
                </Box>
                <Grid container spacing={3}>
                    <TrialGroupSelector
                        trialGroups={trialGroups}
                        trials={trials}
                        trialGroupId={form.trialGroupId}
                        threeDigitTrial={form.threeDigitTrial}
                        days={form.days}
                        onChange={(updates) => {
                            updateForm(updates);
                            if (updates.trialGroupId) fetchTrials(updates.trialGroupId);
                        }}
                        onCreateTrialGroup={handleCreateTrialGroup}
                    />
                    <Grid item xs={12} md={4}>
                        <Box mb={1}>
                            <Typography variant="body2" fontWeight={500}>Images</Typography>
                        </Box>
                        <FileUploader type="images" value={form.images} onChange={(files) => updateForm({ images: files })} showPreview={form.showImagePreview} />
                        <FormControlLabel
                            control={<Checkbox checked={form.showImagePreview} onChange={(e) => updateForm({ showImagePreview: e.target.checked })} size="small" />}
                            label="Show image preview"
                            sx={{ mt: 1 }}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box mb={1}>
                            <Typography variant="body2" fontWeight={500}>Video</Typography>
                        </Box>
                        <FileUploader type="videos" value={form.videos} onChange={(files) => updateForm({ videos: files })} showPreview={form.showVideoPreview} />
                        <FormControlLabel
                            control={<Checkbox checked={form.showVideoPreview} onChange={(e) => updateForm({ showVideoPreview: e.target.checked })} size="small" />}
                            label="Show video preview"
                            sx={{ mt: 1 }}
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box mb={1}>
                            <Typography variant="body2" fontWeight={500}>Process File</Typography>
                        </Box>
                        <FileUploader type="processFiles" value={form.processFiles} onChange={(files) => updateForm({ processFiles: files })} />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField label="Observation" name="observation" value={form.observation}
                            onChange={(e) => updateForm({ observation: e.target.value })}
                            multiline rows={4} fullWidth helperText="Enter any observations from the trial" />
                    </Grid>
                    <Grid item xs={12}>
                        <LocationSelector value={form.location}
                            onChange={(e) => updateForm({ location: e.target.value })} required />
                    </Grid>
                    <LabMeasurements measurements={form.measurements} onChange={updateMeasurements} />
                    {mofCalc && (
                        <Grid item xs={12}>
                            <Box sx={{ p: 2, backgroundColor: 'action.hover', borderRadius: 2 }}>
                                <Typography variant="body2" color="text.secondary">
                                    Auto-calculated MOF: <strong>{mofCalc}</strong>
                                    <span style={{ color: 'var(--mui-palette-text-secondary)', marginLeft: 12 }}>
                                        (from D10={form.measurements.d10 || '-'}, D50={form.measurements.d50 || '-'}, D90={form.measurements.d90 || '-'})
                                    </span>
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                </Grid>
            </DialogContent>

            <DialogActions
                sx={{
                    p: 2, justifyContent: 'space-between', borderTop: '1px solid', borderColor: 'divider',
                    flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: { xs: 1, sm: 0 },
                }}
            >
                <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    <DraftActions formData={form} onDraftLoaded={handleDraftLoaded}
                        onError={(msg) => showNotification(msg, 'error')}
                        onSuccess={(msg) => showNotification(msg, 'success')} />
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, width: { xs: '100%', sm: 'auto' } }}>
                    <Button onClick={handleClose} color="inherit" startIcon={<Cancel />} variant="outlined"
                        disabled={saving} size="small" sx={{ flex: { xs: 1, sm: 'none' } }}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} variant="contained" color="primary" disabled={saving}
                        startIcon={saving ? <CircularProgress size={20} /> : <CloudSync />}
                        sx={{ flex: { xs: 1, sm: 'none' } }}>
                        {saving ? 'Submitting...' : editingObservation ? 'Update' : 'Submit'}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
};

export default TrialObservationForm;