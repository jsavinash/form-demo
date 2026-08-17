import React, { useRef, useState } from 'react';
import { Box, Button, CircularProgress } from '@mui/material';
import { Save, Upload } from '@mui/icons-material';
import {
    saveDraftToStorage,
    downloadDraft,
    parseDraftFile,
    buildDraft,
    restoreDraft,
} from '../../services/draftService';

/**
 * DraftActions - Save draft as JSON, load draft from JSON file
 * Uses buildDraft() to properly serialize File objects (including base64 content)
 * and restoreDraft() to convert them back to real File objects on load.
 */
interface DraftActionsProps {
    formData: any;
    onDraftLoaded: (draft: any) => void;
    onError?: (message: string) => void;
    onSuccess?: (message: string) => void;
}

const DraftActions: React.FC<DraftActionsProps> = ({
    formData,
    onDraftLoaded,
    onError,
    onSuccess,
}) => {
    const loadDraftInputRef = useRef<HTMLInputElement>(null);
    const [savingDraft, setSavingDraft] = useState(false);

    const handleSaveDraft = async () => {
        setSavingDraft(true);
        try {
            const draftData = await buildDraft(formData);
            saveDraftToStorage(draftData);
            downloadDraft(draftData);
            onSuccess && onSuccess('Draft saved successfully. A JSON file has been downloaded.');
        } catch (err: any) {
            console.error('Failed to save draft:', err);
            onError && onError('Failed to save draft: ' + err.message);
        } finally {
            setSavingDraft(false);
        }
    };

    const handleLoadDraft = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const draft = await parseDraftFile(file);
            const restored = restoreDraft(draft);
            onDraftLoaded(restored);
            onSuccess && onSuccess('Draft loaded successfully.');
        } catch (err: any) {
            onError && onError('Failed to load draft: ' + err.message);
        } finally {
            e.target.value = '';
        }
    };

    return (
        <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'row', sm: 'row' }, width: '100%' }}>
            <Button
                onClick={handleSaveDraft}
                color="info"
                startIcon={savingDraft ? <CircularProgress size={16} /> : <Save />}
                variant="outlined"
                size="small"
                disabled={savingDraft}
                title="Save all entered data (including files) to localStorage and download as JSON"
                sx={{ flex: { xs: 1, sm: 'none' } }}
            >
                Save Draft
            </Button>

            <Button
                onClick={() => loadDraftInputRef.current?.click()}
                color="info"
                startIcon={<Upload />}
                variant="outlined"
                size="small"
                title="Load a previously saved draft JSON file"
                sx={{ flex: { xs: 1, sm: 'none' } }}
            >
                Load Draft
            </Button>

            <input
                type="file"
                ref={loadDraftInputRef}
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={handleLoadDraft}
            />
        </Box>
    );
};

export default DraftActions;