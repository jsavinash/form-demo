import { Schema, model, Document } from 'mongoose';

export interface ITrial {
    threeDigitTrial: string;
    _id?: any;
}

export interface ITrialGroup extends Document {
    name: string;
    objective?: string;
    trials: ITrial[];
    createdBy: string;
}

const trialGroupSchema = new Schema<ITrialGroup>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        objective: {
            type: String,
            trim: true,
        },
        trials: [
            {
                threeDigitTrial: {
                    type: String,
                    trim: true,
                },
            },
        ],
        createdBy: {
            type: String,
            default: 'system',
        },
    },
    {
        timestamps: true,
    }
);

export default model<ITrialGroup>('TrialGroup', trialGroupSchema);
