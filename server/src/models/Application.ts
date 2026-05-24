import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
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
  vacancyName: {
    type: String,
    required: true
  },
  employerName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['sent', 'viewed', 'rejected', 'invitation'],
    default: 'sent'
  },
  coverLetter: {
    type: String
  },
  appliedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Ensure user can't apply to the same vacancy twice
applicationSchema.index({ user: 1, vacancyId: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
