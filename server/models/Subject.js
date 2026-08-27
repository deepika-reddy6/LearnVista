const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subjectName: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
    },
    examDate: {
      type: Date,
      required: [true, 'Exam date is required'],
      index: true,
    },
    priorityLevel: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    totalStudyHoursNeeded: {
      type: Number,
      required: true,
      min: [0, 'Total study hours cannot be negative'],
      default: 0,
    },
    availableDailyHours: {
      type: Number,
      required: true,
      min: [0.5, 'Available daily study hours must be at least 0.5 hours'],
      default: 2,
    },
  },
  {
    timestamps: true,
  }
);

const Subject = mongoose.model('Subject', subjectSchema);
module.exports = Subject;
