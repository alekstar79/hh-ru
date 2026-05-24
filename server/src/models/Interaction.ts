import mongoose from 'mongoose';

const interactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    vacancyId: {
        type: String,
        required: true,
        index: true
    },
    type: {
        type: String,
        enum: ['view', 'favorite', 'application'],
        required: true
    },
    vacancyName: String,
    employerName: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// For history, we might want multiple 'view' entries, but only one 'favorite' or 'application'
// Actually, let's keep it simple and just log everything for a full audit trail
interactionSchema.index({ user: 1, timestamp: -1 });

const Interaction = mongoose.model('Interaction', interactionSchema);

export default Interaction;
