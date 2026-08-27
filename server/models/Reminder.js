const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    relatedTaskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
    message: {
      type: String,
      required: [true, 'Reminder message is required'],
      trim: true,
    },
    remindAt: {
      type: Date,
      required: [true, 'Reminder date/time is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'sent'],
      default: 'pending',
      index: true,
    },
    type: {
      type: String,
      enum: ['study-session', 'task', 'exam'],
      required: [true, 'Reminder type is required'],
    },
  },
  {
    timestamps: true,
  }
);

const Reminder = mongoose.model('Reminder', reminderSchema);
module.exports = Reminder;
