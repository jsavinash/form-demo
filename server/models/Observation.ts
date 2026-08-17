import { Schema, model, Document, Types } from 'mongoose';

export interface IFile {
    filename: string;
    originalName: string;
    path: string;
    size: number;
    mimeType: string;
}

export interface IMeasurements {
    waterActivity?: number;
    uncoatedBushelWt?: number;
    coatedBushelWt?: number;
    protein?: number;
    moisture?: number;
    fat?: number;
    pfg?: string;
    hammermillScreen?: string;
    d10?: number;
    d50?: number;
    d90?: number;
    mofCalc?: number;
    mofRotap?: number;
}

export interface IObservation extends Document {
    user: string;
    trialGroupId: Types.ObjectId;
    trialGroupName?: string;
    threeDigitTrial?: string;
    location: string;
    observation?: string;
    images: IFile[];
    videos: IFile[];
    processFiles: IFile[];
    measurements: IMeasurements;
    trialDate: Date;
    status: 'draft' | 'submitted';
    clientId?: string;
    createdBy: string;
}

const fileSchema = new Schema<IFile>(
    {
        filename: { type: String, required: true },
        originalName: { type: String, required: true },
        path: { type: String, required: true },
        size: { type: Number, required: true },
        mimeType: { type: String, required: true },
    },
    { _id: false }
);

const observationSchema = new Schema<IObservation>(
    {
        user: {
            type: String,
            required: true,
            trim: true,
        },
        trialGroupId: {
            type: Schema.Types.ObjectId,
            ref: 'TrialGroup',
            required: true,
        },
        trialGroupName: {
            type: String,
            trim: true,
        },
        threeDigitTrial: {
            type: String,
            trim: true,
        },
        location: {
            type: String,
            enum: [
                'Batching',
                'Slurry',
                'Extrusion',
                'Dryer',
                'FP',
                '4th Floor Lab',
                'Supplement Room',
                'Other',
            ],
            required: true,
        },
        observation: {
            type: String,
            trim: true,
        },
        images: [fileSchema],
        videos: [fileSchema],
        processFiles: [fileSchema],
        measurements: {
            waterActivity: Number,
            uncoatedBushelWt: Number,
            coatedBushelWt: Number,
            protein: Number,
            moisture: Number,
            fat: Number,
            pfg: String,
            hammermillScreen: String,
            d10: Number,
            d50: Number,
            d90: Number,
            mofCalc: Number,
            mofRotap: Number,
        },
        trialDate: {
            type: Date,
            default: Date.now,
        },
        status: {
            type: String,
            enum: ['draft', 'submitted'],
            default: 'submitted',
        },
        clientId: {
            type: String,
            unique: true,
            sparse: true,
        },
        createdBy: {
            type: String,
            default: 'system',
        },
    },
    {
        timestamps: true,
    }
);

// Index for efficient filtering
observationSchema.index({ trialDate: -1 });
observationSchema.index({ user: 1 });
observationSchema.index({ trialGroupName: 1 });
observationSchema.index({ location: 1 });

export default model<IObservation>('Observation', observationSchema);
