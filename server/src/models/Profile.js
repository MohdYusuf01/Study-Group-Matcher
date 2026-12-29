import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      required: true,
    },
    startTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format'],
    },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    college: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    branch: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    semester: {
      type: Number,
      min: 1,
      max: 12,
    },
    subjects: {
      type: [String],
      default: [],
      validate: {
        validator: (v) => v.length <= 20,
        message: 'Cannot have more than 20 subjects',
      },
    },
    skillLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    studyGoals: {
      type: [String],
      default: [],
    },
    studyStyle: {
      type: String,
      enum: ['group_discussion', 'problem_solving', 'teaching_others', 'silent_study'],
      default: 'group_discussion',
    },
    availability: {
      type: [availabilitySchema],
      default: [],
    },
    bio: {
      type: String,
      maxlength: 500,
      default: '',
    },
    interests: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: ['placement_prep', 'university', 'competitive_exam', 'other'],
      default: 'university',
    },
    targetExam: {
      type: String,
      trim: true,
    },
    isProfileComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for efficient matching queries
profileSchema.index({ subjects: 1 });
profileSchema.index({ skillLevel: 1 });
profileSchema.index({ college: 1, branch: 1 });
profileSchema.index({ category: 1 });

// Check profile completeness before saving
profileSchema.pre('save', function (next) {
  this.isProfileComplete =
    this.subjects.length > 0 &&
    !!this.skillLevel &&
    !!this.studyStyle &&
    this.availability.length > 0;
  next();
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;
