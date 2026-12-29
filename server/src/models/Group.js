import mongoose from 'mongoose';

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Group name is required'],
      trim: true,
      minlength: [2, 'Group name must be at least 2 characters'],
      maxlength: [60, 'Group name cannot exceed 60 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    maxMembers: {
      type: Number,
      default: 10,
      min: 2,
      max: 50,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    avatar: {
      type: String,
      default: '',
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
groupSchema.index({ subject: 1 });
groupSchema.index({ members: 1 });
groupSchema.index({ admin: 1 });
groupSchema.index({ tags: 1 });

// Virtual: member count
groupSchema.virtual('memberCount').get(function () {
  return this.members?.length || 0;
});

// Ensure admin is always a member
groupSchema.pre('save', function (next) {
  if (this.admin && !this.members.some((m) => m.equals(this.admin))) {
    this.members.unshift(this.admin);
  }
  next();
});

const Group = mongoose.model('Group', groupSchema);

export default Group;
