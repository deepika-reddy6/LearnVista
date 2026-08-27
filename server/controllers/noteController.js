const Note = require('../models/Note');
const Subject = require('../models/Subject');

/**
 * @desc    Get all study notes for the authenticated user
 * @route   GET /api/notes
 * @access  Private
 */
const getNotes = async (req, res) => {
  try {
    const { search, subjectId } = req.query;

    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { originalContent: { $regex: search, $options: 'i' } },
        { aiSummary: { $regex: search, $options: 'i' } },
      ];
    }

    if (subjectId) {
      query.subjectId = subjectId;
    }

    const notes = await Note.find(query)
      .populate('subjectId', 'subjectName priorityLevel')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: notes.length,
      data: notes,
    });
  } catch (error) {
    console.error('[Get Notes Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching notes',
    });
  }
};

/**
 * @desc    Get a single note by ID
 * @route   GET /api/notes/:id
 * @access  Private
 */
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('subjectId', 'subjectName');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    if (note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this note',
      });
    }

    return res.status(200).json({
      success: true,
      data: note,
    });
  } catch (error) {
    console.error('[Get Note By ID Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching note',
    });
  }
};

/**
 * @desc    Create a new note
 * @route   POST /api/notes
 * @access  Private
 */
const createNote = async (req, res) => {
  try {
    const {
      subjectId,
      title,
      originalContent,
      aiSummary,
      importantPoints,
      keyTerms,
      revisionPoints,
    } = req.body;

    if (!subjectId || !title || !originalContent) {
      return res.status(400).json({
        success: false,
        message: 'Please provide subjectId, title, and originalContent',
      });
    }

    const subject = await Subject.findById(subjectId);
    if (!subject || subject.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found or does not belong to user',
      });
    }

    const note = await Note.create({
      userId: req.user._id,
      subjectId,
      title,
      originalContent,
      aiSummary: aiSummary || '',
      importantPoints: Array.isArray(importantPoints) ? importantPoints : [],
      keyTerms: Array.isArray(keyTerms) ? keyTerms : [],
      revisionPoints: Array.isArray(revisionPoints) ? revisionPoints : [],
    });

    const populatedNote = await note.populate('subjectId', 'subjectName priorityLevel');

    return res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: populatedNote,
    });
  } catch (error) {
    console.error('[Create Note Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating note',
    });
  }
};

/**
 * @desc    Update a note
 * @route   PUT /api/notes/:id
 * @access  Private
 */
const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    if (note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this note',
      });
    }

    const {
      title,
      originalContent,
      aiSummary,
      importantPoints,
      keyTerms,
      revisionPoints,
      subjectId,
    } = req.body;

    if (title) note.title = title;
    if (originalContent) note.originalContent = originalContent;
    if (aiSummary !== undefined) note.aiSummary = aiSummary;
    if (Array.isArray(importantPoints)) note.importantPoints = importantPoints;
    if (Array.isArray(keyTerms)) note.keyTerms = keyTerms;
    if (Array.isArray(revisionPoints)) note.revisionPoints = revisionPoints;
    if (subjectId) {
      const subject = await Subject.findById(subjectId);
      if (!subject || subject.userId.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message: 'Subject not found or does not belong to user',
        });
      }
      note.subjectId = subjectId;
    }

    const updatedNote = await note.save();
    const populated = await updatedNote.populate('subjectId', 'subjectName priorityLevel');

    return res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: populated,
    });
  } catch (error) {
    console.error('[Update Note Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating note',
    });
  }
};

/**
 * @desc    Delete a note
 * @route   DELETE /api/notes/:id
 * @access  Private
 */
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found',
      });
    }

    if (note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this note',
      });
    }

    await note.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    console.error('[Delete Note Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting note',
    });
  }
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
};
