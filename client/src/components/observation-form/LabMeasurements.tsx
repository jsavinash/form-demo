import React from 'react';
import { TextField, Grid, InputAdornment, IconButton, Tooltip, Box } from '@mui/material';
import { Dialpad } from '@mui/icons-material';
import { Measurements } from '../../types';

/**
 * LabMeasurements - All measurement input fields for the observation form
 * Extracted from TrialObservationForm for reusability
 */
interface LabMeasurementsProps {
    measurements: Measurements;
    onChange: (name: string, value: string) => void;
}

const LabMeasurements: React.FC<LabMeasurementsProps> = ({ measurements, onChange }) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        onChange(name, value);
    };

    interface MeasurementField {
        name: keyof Measurements;
        label: string;
        type: string;
    }

    const measurementFields: MeasurementField[] = [
        { name: 'waterActivity', label: 'Water Activity', type: 'number' },
        { name: 'uncoatedBushelWt', label: 'Uncoated Bushel Wt', type: 'number' },
        { name: 'coatedBushelWt', label: 'Coated Bushel Wt', type: 'number' },
        { name: 'protein', label: 'Protein', type: 'number' },
        { name: 'moisture', label: 'Moisture', type: 'number' },
        { name: 'fat', label: 'Fat', type: 'number' },
    ];

    const renderTextField = ({ name, label, type }: MeasurementField) => (
        <Grid item xs={12} md={6} key={name as string}>
            <TextField
                label={label}
                name={name as string}
                type={type}
                value={measurements[name] ?? ''}
                onChange={handleChange}
                size="small"
                fullWidth
            />
        </Grid>
    );

    return (
        <>
            {/* Standard Measurement Fields */}
            <Grid item xs={12}>
                <Grid container spacing={2}>
                    {measurementFields.map(renderTextField)}

                    {/* PFG with keypad icon */}
                    <Grid item xs={12} md={6}>
                        <TextField
                            label="PFG"
                            name="pfg"
                            value={measurements.pfg ?? ''}
                            onChange={handleChange}
                            size="small"
                            fullWidth
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <Tooltip title="Switch to number pad">
                                            <IconButton size="small" type="button">
                                                <Dialpad />
                                            </IconButton>
                                        </Tooltip>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>

                    {/* Hammermill Screen with keypad icon */}
                    <Grid item xs={12} md={6}>
                        <TextField
                            label="Hammermill Screen"
                            name="hammermillScreen"
                            value={measurements.hammermillScreen ?? ''}
                            onChange={handleChange}
                            size="small"
                            fullWidth
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <Tooltip title="Switch to number pad">
                                            <IconButton size="small" type="button">
                                                <Dialpad />
                                            </IconButton>
                                        </Tooltip>
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>

                    {/* Particle Size Data */}
                    <Grid item xs={12} md={4}>
                        <TextField
                            label="D10"
                            name="d10"
                            type="number"
                            value={measurements.d10 ?? ''}
                            onChange={handleChange}
                            size="small"
                            fullWidth
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            label="D50"
                            name="d50"
                            type="number"
                            value={measurements.d50 ?? ''}
                            onChange={handleChange}
                            size="small"
                            fullWidth
                        />
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <TextField
                            label="D90"
                            name="d90"
                            type="number"
                            value={measurements.d90 ?? ''}
                            onChange={handleChange}
                            size="small"
                            fullWidth
                        />
                    </Grid>

                    {/* MOF (Calc) - auto-calculated */}
                    <Grid item xs={12} md={6}>
                        <TextField
                            label="MOF (Calc)"
                            name="mofCalc"
                            value={measurements.mofCalc ?? ''}
                            InputProps={{ readOnly: true }}
                            size="small"
                            fullWidth
                            helperText="Auto-calculated from D10/D50/D90"
                        />
                    </Grid>

                    {/* MOF (Rotap) - user input */}
                    <Grid item xs={12} md={6}>
                        <TextField
                            label="MOF (Rotap)"
                            name="mofRotap"
                            type="number"
                            value={measurements.mofRotap ?? ''}
                            onChange={handleChange}
                            size="small"
                            fullWidth
                        />
                    </Grid>
                </Grid>
            </Grid>
        </>
    );
};

export default LabMeasurements;