const Reminder = require('../models/Reminder');

/**
 * @desc    Get all reminders for the authenticated user
 * @route   GET /api/reminders
 * @access  Private
 */
const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user._id })
      .populate('relatedTaskId', 'title dueDate')
      .sort({ remindAt: 1 });

    return res.status(200).json({
      success: true,
      count: reminders.length,
      data: reminders,
    });
  } catch (error) {
    console.error('[Get Reminders Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching reminders',
    });
  }
};

/**
 * @desc    Create a custom reminder
 * @route   POST /api/reminders
 * @access  Private
 */
const createReminder = async (req, res) => {
  try {
    const { message, remindAt, type, relatedTaskId } = req.body;

    if (!message || !remindAt || !type) {
      return res.status(400).json({
        success: false,
        message: 'Please provide message, remindAt, and type',
      });
    }

    const reminder = await Reminder.create({
      userId: req.user._id,
      message,
      remindAt: new Date(remindAt),
      type,
      relatedTaskId: relatedTaskId || null,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Reminder created successfully',
      data: reminder,
    });
  } catch (error) {
    console.error('[Create Reminder Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating reminder',
    });
  }
};

/**
 * @desc    Mark a reminder as read/sent
 * @route   PUT /api/reminders/:id/read
 * @access  Private
 */
const markAsRead = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found',
      });
    }

    if (reminder.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this reminder',
      });
    }

    reminder.status = 'sent';
    const updatedReminder = await reminder.save();

    return res.status(200).json({
      success: true,
      message: 'Reminder marked as read',
      data: updatedReminder,
    });
  } catch (error) {
    console.error('[Mark Reminder Read Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating reminder',
    });
  }
};

/**
 * @desc    Delete a reminder
 * @route   DELETE /api/reminders/:id
 * @access  Private
 */
const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found',
      });
    }

    if (reminder.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this reminder',
      });
    }

    await reminder.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Reminder deleted successfully',
    });
  } catch (error) {
    console.error('[Delete Reminder Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting reminder',
    });
  }
};

module.exports = {
  getReminders,
  createReminder,
  markAsRead,
  deleteReminder,
};
