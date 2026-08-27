const Subject = require('../models/Subject');

/**
 * @desc    Get all subjects for the authenticated user
 * @route   GET /api/subjects
 * @access  Private
 */
const getSubjects = async (req, res) => {
  try {
    // ALWAYS enforce user data isolation via req.user._id
    const subjects = await Subject.find({ userId: req.user._id }).sort({ examDate: 1 });

    // Calculate days until exam for each subject
    const subjectsWithCountdown = subjects.map((subject) => {
      const today = new Date();
      const examDate = new Date(subject.examDate);
      const diffTime = examDate - today;
      const daysUntilExam = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return {
        ...subject.toObject(),
        daysUntilExam: daysUntilExam > 0 ? daysUntilExam : 0,
        isExamPassed: daysUntilExam < 0,
      };
    });

    return res.status(200).json({
      success: true,
      count: subjectsWithCountdown.length,
      data: subjectsWithCountdown,
    });
  } catch (error) {
    console.error('[Get Subjects Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching subjects',
    });
  }
};

/**
 * @desc    Create a new subject
 * @route   POST /api/subjects
 * @access  Private
 */
const createSubject = async (req, res) => {
  try {
    const {
      subjectName,
      examDate,
      priorityLevel,
      totalStudyHoursNeeded,
      availableDailyHours,
    } = req.body;

    // Validate required fields
    if (!subjectName || !examDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide subjectName and examDate',
      });
    }

    // Validate date format
    const parsedExamDate = new Date(examDate);
    if (isNaN(parsedExamDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid examDate format. Provide a valid date (e.g. YYYY-MM-DD)',
      });
    }

    // Create subject linked to authenticated user
    const subject = await Subject.create({
      userId: req.user._id,
      subjectName,
      examDate: parsedExamDate,
      priorityLevel: priorityLevel && ['low', 'medium', 'high'].includes(priorityLevel) ? priorityLevel : 'medium',
      totalStudyHoursNeeded: totalStudyHoursNeeded !== undefined ? Number(totalStudyHoursNeeded) : 0,
      availableDailyHours: availableDailyHours !== undefined ? Number(availableDailyHours) : 2,
    });

    return res.status(201).json({
      success: true,
      message: 'Subject created successfully',
      data: subject,
    });
  } catch (error) {
    console.error('[Create Subject Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating subject',
    });
  }
};

/**
 * @desc    Update a subject
 * @route   PUT /api/subjects/:id
 * @access  Private
 */
const updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    // Ownership verification: Check if subject belongs to authenticated user
    if (subject.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this subject',
      });
    }

    const {
      subjectName,
      examDate,
      priorityLevel,
      totalStudyHoursNeeded,
      availableDailyHours,
    } = req.body;

    if (subjectName) subject.subjectName = subjectName;
    if (examDate) {
      const parsedExamDate = new Date(examDate);
      if (isNaN(parsedExamDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid examDate format',
        });
      }
      subject.examDate = parsedExamDate;
    }
    if (priorityLevel && ['low', 'medium', 'high'].includes(priorityLevel)) {
      subject.priorityLevel = priorityLevel;
    }
    if (totalStudyHoursNeeded !== undefined) {
      subject.totalStudyHoursNeeded = Number(totalStudyHoursNeeded);
    }
    if (availableDailyHours !== undefined) {
      subject.availableDailyHours = Number(availableDailyHours);
    }

    const updatedSubject = await subject.save();

    return res.status(200).json({
      success: true,
      message: 'Subject updated successfully',
      data: updatedSubject,
    });
  } catch (error) {
    console.error('[Update Subject Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating subject',
    });
  }
};

/**
 * @desc    Delete a subject
 * @route   DELETE /api/subjects/:id
 * @access  Private
 */
const deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found',
      });
    }

    // Ownership verification: Check if subject belongs to authenticated user
    if (subject.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this subject',
      });
    }

    await subject.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Subject deleted successfully',
    });
  } catch (error) {
    console.error('[Delete Subject Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting subject',
    });
  }
};

module.exports = {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
};
