import React from 'react';
import { FormControl, FormLabel, RadioGroup, FormControlLabel, Radio } from '@mui/material';

const LOCATIONS = [
    'Batching',
    'Slurry',
    'Extrusion',
    'Dryer',
    'FP',
    '4th Floor Lab',
    'Supplement Room',
    'Other',
];

/**
 * LocationSelector - Radio button group for location selection
 * Uses a grid layout for better use of horizontal space
 */
interface LocationSelectorProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    required?: boolean;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({ value, onChange, required = false }) => {
    return (
        <FormControl component="fieldset" required={required} fullWidth>
            <FormLabel component="legend">Location</FormLabel>
            <RadioGroup
                row
                name="location"
                value={value || ''}
                onChange={onChange}
                sx={{
                    flexWrap: 'wrap',
                    gap: 1,
                    '& .MuiFormControlLabel-root': {
                        marginRight: 0,
                    },
                    '& .MuiFormControlLabel-label': {
                        padding: '6px 12px',
                        borderRadius: 1,
                        transition: 'all 0.2s ease',
                    },
                    '& .Mui-checked + .MuiFormControlLabel-label': {
                        backgroundColor: 'action.selected',
                    },
                }}
            >
                {LOCATIONS.map((loc) => (
                    <FormControlLabel
                        key={loc}
                        value={loc}
                        control={<Radio size="small" />}
                        label={loc}
                    />
                ))}
            </RadioGroup>
        </FormControl>
    );
};

export default LocationSelector;