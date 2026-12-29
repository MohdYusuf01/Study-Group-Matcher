import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: [true, 'Session must belong to a group'],
      index: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format'],
    },
    durationMinutes: {
      type: Number,
      default: 60,
      min: 15,
      max: 300,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: ['scheduled', 'active', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    meetingLink: {
      type: String,
      default: '',
    },
    roomId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save to generate a unique room ID if none exists
sessionSchema.pre('save', function (next) {
  if (!this.roomId) {
    this.roomId = `room_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
  }
  next();
});

// Indexes for fast session lookups
sessionSchema.index({ group: 1, startTime: 1 });
sessionSchema.index({ roomId: 1 }, { unique: true });

const Session = mongoose.model('Session', sessionSchema);

export default Session;
