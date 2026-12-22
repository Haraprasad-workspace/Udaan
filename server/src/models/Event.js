import mongoose from 'mongoose';

const scheduleItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    venue: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
  },
  { _id: true }
);

const roundSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed'],
      default: 'upcoming',
    },
    scheduledAt: { type: String, default: '' },
    venue: { type: String, default: '' },
  },
  { _id: true }
);

const volunteerAssignmentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    responsibility: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Technical',
        'Cultural',
        'Sports',
        'Workshop',
        'Hackathon',
        'Management',
        'Gaming',
        'Other',
      ],
      default: 'Technical',
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    endDate: {
      type: Date,
    },
    registrationDeadline: {
      type: Date,
    },
    registrationType: {
      type: String,
      enum: ['individual', 'team', 'both'],
      default: 'individual',
    },
    minTeamSize: {
      type: Number,
      default: 1,
      min: 1,
    },
    maxTeamSize: {
      type: Number,
      default: 4,
      min: 1,
    },
    maxParticipants: {
      type: Number,
      default: 100,
      min: 1,
    },
    rules: [
      {
        type: String,
        trim: true,
      },
    ],
    schedule: [scheduleItemSchema],
    rounds: [roundSchema],
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    volunteers: [volunteerAssignmentSchema],
    accentColor: {
      type: String,
      default: '#f59e0b',
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
