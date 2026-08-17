// Draft service - save/load draft observations as JSON files
// Also auto-saves drafts to localStorage for offline recovery

const DRAFT_STORAGE_KEY = 'trial_observation_draft';

// Save draft to localStorage (auto-save)
export const saveDraftToStorage = (formData) => {
    try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
        return true;
    } catch (err) {
        console.error('Error saving draft to storage:', err);
        return false;
    }
};

// Load draft from localStorage
export const loadDraftFromStorage = () => {
    try {
        const data = localStorage.getItem(DRAFT_STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    } catch (err) {
        console.error('Error loading draft from storage:', err);
        return null;
    }
};

// Clear draft from localStorage
export const clearDraftFromStorage = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
};

// Download draft as JSON file
export const downloadDraft = (formData, filename = 'trial-observation-draft.json') => {
    const json = JSON.stringify(formData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

// Parse a draft JSON file
export const parseDraftFile = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                resolve(data);
            } catch (err) {
                reject(new Error('Invalid JSON file'));
            }
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
};

// Read a File object as a base64 data URL
const readFileAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
        reader.readAsDataURL(file);
    });
};

// Convert File objects to serializable data (base64 content + metadata) for draft storage
export const serializeFiles = async (files) => {
    if (!files || files.length === 0) return [];
    const serialized = [];
    for (const file of files) {
        try {
            const dataUrl = await readFileAsDataURL(file);
            serialized.push({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                dataUrl, // Base64-encoded file content
            });
        } catch (err) {
            console.error(`Failed to serialize file ${file.name}:`, err);
            // Still include metadata so the file name is preserved
            serialized.push({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                dataUrl: null,
            });
        }
    }
    return serialized;
};

// Convert serialized draft file data back to File objects
export const deserializeFiles = (serializedFiles) => {
    if (!serializedFiles || serializedFiles.length === 0) return [];
    return serializedFiles
        .map((f) => {
            // Already a real File object (e.g. draft was already restored)
            if (f instanceof File) return f;

            // Skip entries without actual content
            if (!f || !f.dataUrl) return null;

            try {
                // Convert base64 data URL back to a File object
                const byteString = atob(f.dataUrl.split(',')[1]);
                const mimeString = f.dataUrl.split(',')[0].split(':')[1].split(';')[0];
                const ab = new ArrayBuffer(byteString.length);
                const ia = new Uint8Array(ab);
                for (let i = 0; i < byteString.length; i++) {
                    ia[i] = byteString.charCodeAt(i);
                }
                const blob = new Blob([ab], { type: f.type || mimeString });
                return new File([blob], f.name, {
                    type: f.type || mimeString,
                    lastModified: f.lastModified || Date.now(),
                });
            } catch (err) {
                console.error(`Failed to deserialize file ${f.name}:`, err);
                return null;
            }
        })
        .filter(Boolean);
};

// Build a draft object from form state (async - reads file contents as base64)
export const buildDraft = async (formState) => {
    const [images, videos, processFiles] = await Promise.all([
        serializeFiles(formState.images),
        serializeFiles(formState.videos),
        serializeFiles(formState.processFiles),
    ]);

    return {
        ...formState,
        images,
        videos,
        processFiles,
        savedAt: new Date().toISOString(),
    };
};

// Restore a draft object back to form state with real File objects
export const restoreDraft = (draft) => {
    if (!draft) return null;

    return {
        ...draft,
        images: deserializeFiles(draft.images),
        videos: deserializeFiles(draft.videos),
        processFiles: deserializeFiles(draft.processFiles),
    };
};