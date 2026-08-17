const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
    {
        filename: String,
        originalName: String,
        path: String,
        size: Number,
        mimeType: String,
    },
    { _id: false }
);

const observationSchema = new mongoose.Schema(
    {
        user: {
            type: String,
            required: true,
            trim: true,
        },
        trialGroupId: {
            type: mongoose.Schema.Types.ObjectId,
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

module.exports = mongoose.model('Observation', observationSchema);