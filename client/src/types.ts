// Shared TypeScript types for the trial observation application

export interface User {
    name: string;
    location: string;
    type: string;
}

export interface FileMeta {
    _id?: string;
    filename?: string;
    originalName?: string;
    path?: string;
    size?: number;
    mimeType?: string;
}

export interface Measurements {
    waterActivity?: string;
    uncoatedBushelWt?: string;
    coatedBushelWt?: string;
    protein?: string;
    moisture?: string;
    fat?: string;
    pfg?: string;
    hammermillScreen?: string;
    d10?: string;
    d50?: string;
    d90?: string;
    mofCalc?: string;
    mofRotap?: string;
}

export interface Trial {
    _id?: string;
    threeDigitTrial: string;
}

export interface TrialGroup {
    _id: string;
    name: string;
    objective?: string;
    trials?: Trial[];
    createdBy?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface Observation {
    _id?: string;
    user: string;
    trialGroupId: string | TrialGroup | { _id: string };
    trialGroupName?: string;
    threeDigitTrial?: string;
    location: string;
    observation?: string;
    images: FileMeta[];
    videos: FileMeta[];
    processFiles: FileMeta[];
    measurements?: Partial<Measurements>;
    trialDate: string;
    status: 'draft' | 'submitted';
    clientId?: string;
    createdBy: string;
}

export interface SerializedFile {
    name: string;
    size: number;
    type: string;
    lastModified: number;
    dataUrl: string | null;
}

export interface FormState {
    trialGroupId: string;
    trialGroupName: string;
    threeDigitTrial: string;
    days: number;
    location: string;
    observation: string;
    measurements: Measurements;
    showImagePreview: boolean;
    showVideoPreview: boolean;
    images: any[];
    videos: any[];
    processFiles: any[];
}

export interface NotificationOptions {
    autoHideDuration?: number;
}

export interface OfflineQueueItem {
    clientId?: string;
    _queuedAt: string;
    _syncStatus: string;
    [key: string]: any;
}

export type FileUploadType = 'images' | 'videos' | 'processFiles';