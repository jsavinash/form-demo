const mongoose = require('mongoose');

const trialGroupSchema = new mongoose.Schema(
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

module.exports = mongoose.model('TrialGroup', trialGroupSchema);