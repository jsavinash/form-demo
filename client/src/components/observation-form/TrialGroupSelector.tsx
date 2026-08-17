import React, { useState } from 'react';
import {
    Autocomplete,
    TextField,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    CircularProgress,
    Alert,
} from '@mui/material';
import { AddCircleOutline, Save } from '@mui/icons-material';
import { TrialGroup, Trial } from '../../types';

interface SelectorOption extends TrialGroup {
    isCreate?: boolean;
}

/**
 * TrialGroupSelector - Handles trial group and trial selection.
 * If a trial group is not found in the dropdown, shows an "Add" option
 * to create the new trial group instantly.
 */
interface TrialGroupSelectorProps {
    trialGroups: TrialGroup[];
    trials: Trial[];
    trialGroupId: string;
    threeDigitTrial: string;
    days: number;
    onChange: (updates: any) => void;
    onCreateTrialGroup: (data: { name: string; objective?: string; trials: Trial[] }) => Promise<TrialGroup>;
}

const TrialGroupSelector: React.FC<TrialGroupSelectorProps> = ({
    trialGroups,
    trials,
    trialGroupId,
    threeDigitTrial,
    days,
    onChange,
    onCreateTrialGroup,
}) => {
    const [groupInput, setGroupInput] = useState('');
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [objective, setObjective] = useState('');
    const [trialCodes, setTrialCodes] = useState('');
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState('');

    // Filter groups by name, objective, or trial codes
    // If input doesn't match any existing group, append an "Add" option
    const filterOptions = (options: SelectorOption[], state: any) => {
        const input = state.inputValue.trim().toLowerCase();
        if (!input) return options;

        const filtered = options.filter(
            (opt) =>
                opt.name.toLowerCase().includes(input) ||
                (opt.objective || '').toLowerCase().includes(input) ||
                (opt.trials || []).some((t) =>
                    String(t.threeDigitTrial || '').toLowerCase().includes(input)
                )
        );

        // Only show "Add" option if no existing group matches exactly
        if (input && !filtered.some((opt) => opt.name.toLowerCase() === input)) {
            filtered.push({ isCreate: true, name: state.inputValue.trim() } as SelectorOption);
        }
        return filtered;
    };

    const handleTrialGroupChange = (event: any, value: SelectorOption | null) => {
        if (!value) {
            onChange({ trialGroupId: '', trialGroupName: '', threeDigitTrial: '' });
            return;
        }

        // Create-new-group option selected
        if (value.isCreate) {
            setNewGroupName(value.name);
            setCreateError('');
            setCreateDialogOpen(true);
            return;
        }

        onChange({
            trialGroupId: value._id,
            trialGroupName: value.name,
            threeDigitTrial: '',
        });
    };

    const handleTrialChange = (event: any, value: Trial | string | null) => {
        const trialValue = typeof value === 'string' ? value : value?.threeDigitTrial || '';
        onChange({
            threeDigitTrial: trialValue,
        });
    };

    const handleDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange({ days: e.target.value });
    };

    const handleCreateGroup = async () => {
        if (!newGroupName.trim()) {
            setCreateError('Trial group name is required');
            return;
        }
        if (trialGroups.some((g) => g.name.toLowerCase() === newGroupName.trim().toLowerCase())) {
            setCreateError(`Trial group "${newGroupName.trim()}" already exists. Select it from the list instead.`);
            return;
        }

        setCreating(true);
        setCreateError('');
        try {
            const trialsArray = trialCodes
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
                .map((threeDigitTrial) => ({ threeDigitTrial }));

            await onCreateTrialGroup({
                name: newGroupName.trim(),
                objective: objective.trim() || undefined,
                trials: trialsArray,
            });

            // Reset dialog state
            setCreateDialogOpen(false);
            setNewGroupName('');
            setObjective('');
            setTrialCodes('');
            setGroupInput('');
        } catch (err: any) {
            setCreateError(err.message || 'Failed to create trial group');
        } finally {
            setCreating(false);
        }
    };

    const handleCloseCreateDialog = () => {
        if (creating) return;
        setCreateDialogOpen(false);
        setCreateError('');
    };

    return (
        <>
            <Grid item xs={12} md={5}>
                <Autocomplete
                    options={trialGroups as SelectorOption[]}
                    filterOptions={filterOptions}
                    getOptionLabel={(option: SelectorOption) => option.name || ''}
                    value={trialGroups.find((g) => g._id === trialGroupId) || null}
                    onChange={handleTrialGroupChange}
                    inputValue={groupInput}
                    onInputChange={(_, value) => setGroupInput(value)}
                    renderOption={(props, option: SelectorOption) =>
                        option.isCreate ? (
                            <li
                                {...props}
                                style={{
                                    color: '#1976d2',
                                    fontStyle: 'italic',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                }}
                            >
                                <AddCircleOutline fontSize="small" style={{ marginRight: 8 }} />
                                Add "{option.name}"
                            </li>
                        ) : (
                            <li {...props}>
                                <Box>
                                    <Typography variant="body2" fontWeight={500}>
                                        {option.name}
                                    </Typography>
                                    {option.objective && (
                                        <Typography variant="caption" color="text.secondary">
                                            {option.objective}
                                        </Typography>
                                    )}
                                    {option.trials && option.trials.length > 0 && (
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            Trials: {option.trials.map((t) => t.threeDigitTrial).join(', ')}
                                        </Typography>
                                    )}
                                </Box>
                            </li>
                        )
                    }
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Trial Group (search name/code)"
                            variant="outlined"
                            required
                            size="small"
                            placeholder="Type to search or add new..."
                        />
                    )}
                />
            </Grid>

            <Grid item xs={12} md={3}>
                <TextField
                    label="+/- Days"
                    type="number"
                    name="days"
                    value={days || 3}
                    onChange={handleDaysChange}
                    fullWidth
                    size="small"
                    InputProps={{
                        startAdornment: <span style={{ marginRight: 4 }}>±</span>,
                    }}
                />
            </Grid>

            <Grid item xs={12} md={4}>
                <Autocomplete
                    options={trials}
                    getOptionLabel={(option: Trial) => option.threeDigitTrial || ''}
                    value={trials.find((t) => t.threeDigitTrial === threeDigitTrial) || null}
                    onChange={handleTrialChange}
                    disabled={!trialGroupId}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Three Digit Trial"
                            variant="outlined"
                            size="small"
                        />
                    )}
                />
            </Grid>

            {/* Create New Trial Group Dialog */}
            <Dialog open={createDialogOpen} onClose={handleCloseCreateDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Add New Trial Group</DialogTitle>
                <DialogContent dividers>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            The trial group "{newGroupName}" was not found. Create it instantly to continue.
                        </Typography>

                        <TextField
                            label="Trial Group Name"
                            value={newGroupName}
                            onChange={(e) => setNewGroupName(e.target.value)}
                            fullWidth
                            size="small"
                            required
                            autoFocus
                        />

                        <TextField
                            label="Objective (optional)"
                            value={objective}
                            onChange={(e) => setObjective(e.target.value)}
                            fullWidth
                            size="small"
                            multiline
                            rows={2}
                            placeholder="e.g. Evaluate extrusion parameters"
                        />

                        <TextField
                            label="Three Digit Trial Codes (comma separated, optional)"
                            value={trialCodes}
                            onChange={(e) => setTrialCodes(e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="e.g. 101, 102, 103"
                            helperText="Add trial codes to this group immediately"
                        />

                        {createError && <Alert severity="error">{createError}</Alert>}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseCreateDialog} color="inherit" disabled={creating} size="small">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreateGroup}
                        color="primary"
                        variant="contained"
                        startIcon={creating ? <CircularProgress size={16} /> : <Save />}
                        disabled={creating}
                        size="small"
                    >
                        {creating ? 'Creating...' : 'Create & Select'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default TrialGroupSelector;