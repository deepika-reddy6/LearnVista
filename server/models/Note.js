const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Note title is required'],
      trim: true,
    },
    originalContent: {
      type: String,
      required: [true, 'Original note content is required'],
    },
    aiSummary: {
      type: String,
      default: '',
    },
    importantPoints: {
      type: [String],
      default: [],
    },
    keyTerms: {
      type: [String],
      default: [],
    },
    revisionPoints: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Note = mongoose.model('Note', noteSchema);
module.exports = Note;
