const StudyPlan = require('../models/StudyPlan');
const Subject = require('../models/Subject');

/**
 * @desc    Get study plan sessions for the authenticated user (supports date & subject filtering)
 * @route   GET /api/studyplan
 * @access  Private
 */
const getStudyPlans = async (req, res) => {
  try {
    const { date, startDate, endDate, subjectId, status } = req.query;

    const query = { userId: req.user._id };

    // Filter by specific date
    if (date) {
      const targetDate = new Date(date);
      const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
      query.scheduledDate = { $gte: startOfDay, $lte: endOfDay };
    } else if (startDate && endDate) {
      // Filter by date range
      query.scheduledDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    if (subjectId) {
      query.subjectId = subjectId;
    }

    if (status && ['pending', 'completed', 'missed'].includes(status)) {
      query.status = status;
    }

    const studyPlans = await StudyPlan.find(query)
      .populate('subjectId', 'subjectName priorityLevel')
      .sort({ scheduledDate: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      count: studyPlans.length,
      data: studyPlans,
    });
  } catch (error) {
    console.error('[Get StudyPlans Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching study plans',
    });
  }
};

/**
 * @desc    Create a manual study plan session
 * @route   POST /api/studyplan
 * @access  Private
 */
const createStudyPlan = async (req, res) => {
  try {
    const {
      subjectId,
      scheduledDate,
      startTime,
      endTime,
      topic,
      durationMinutes,
      notes,
    } = req.body;

    if (!subjectId || !scheduledDate || !startTime || !endTime || !topic) {
      return res.status(400).json({
        success: false,
        message: 'Please provide subjectId, scheduledDate, startTime, endTime, and topic',
      });
    }

    // Verify subject exists and belongs to authenticated user
    const subject = await Subject.findById(subjectId);
    if (!subject || subject.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found or does not belong to user',
      });
    }

    const studyPlan = await StudyPlan.create({
      userId: req.user._id,
      subjectId,
      scheduledDate: new Date(scheduledDate),
      startTime,
      endTime,
      topic,
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
      status: 'pending',
      generatedBy: 'Manual',
      notes: notes || '',
    });

    const populatedStudyPlan = await studyPlan.populate('subjectId', 'subjectName priorityLevel');

    return res.status(201).json({
      success: true,
      message: 'Study plan session created successfully',
      data: populatedStudyPlan,
    });
  } catch (error) {
    console.error('[Create StudyPlan Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating study plan',
    });
  }
};

/**
 * @desc    Update a study plan session (e.g., mark completed, missed, or edit details)
 * @route   PUT /api/studyplan/:id
 * @access  Private
 */
const updateStudyPlan = async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findById(req.params.id);

    if (!studyPlan) {
      return res.status(404).json({
        success: false,
        message: 'Study plan session not found',
      });
    }

    // Verify ownership
    if (studyPlan.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this study plan session',
      });
    }

    const {
      status,
      topic,
      startTime,
      endTime,
      durationMinutes,
      notes,
      scheduledDate,
    } = req.body;

    if (status && ['pending', 'completed', 'missed'].includes(status)) {
      studyPlan.status = status;
    }
    if (topic) studyPlan.topic = topic;
    if (startTime) studyPlan.startTime = startTime;
    if (endTime) studyPlan.endTime = endTime;
    if (durationMinutes !== undefined) studyPlan.durationMinutes = Number(durationMinutes);
    if (notes !== undefined) studyPlan.notes = notes;
    if (scheduledDate) studyPlan.scheduledDate = new Date(scheduledDate);

    const updatedStudyPlan = await studyPlan.save();
    const populated = await updatedStudyPlan.populate('subjectId', 'subjectName priorityLevel');

    return res.status(200).json({
      success: true,
      message: 'Study plan session updated successfully',
      data: populated,
    });
  } catch (error) {
    console.error('[Update StudyPlan Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating study plan',
    });
  }
};

/**
 * @desc    Delete a study plan session
 * @route   DELETE /api/studyplan/:id
 * @access  Private
 */
const deleteStudyPlan = async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findById(req.params.id);

    if (!studyPlan) {
      return res.status(404).json({
        success: false,
        message: 'Study plan session not found',
      });
    }

    // Verify ownership
    if (studyPlan.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this study plan session',
      });
    }

    await studyPlan.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Study plan session deleted successfully',
    });
  } catch (error) {
    console.error('[Delete StudyPlan Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting study plan',
    });
  }
};

module.exports = {
  getStudyPlans,
  createStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
};
