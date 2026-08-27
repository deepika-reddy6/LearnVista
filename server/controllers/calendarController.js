const StudyPlan = require('../models/StudyPlan');
const Task = require('../models/Task');
const Subject = require('../models/Subject');

/**
 * @desc    Get consolidated calendar events (study sessions, tasks, exams)
 * @route   GET /api/calendar
 * @access  Private
 */
const getCalendarEvents = async (req, res) => {
  try {
    const { month, year, startDate, endDate } = req.query;

    let start = startDate ? new Date(startDate) : new Date();
    let end = endDate ? new Date(endDate) : new Date();

    if (month && year) {
      start = new Date(year, month - 1, 1);
      end = new Date(year, month, 0, 23, 59, 59, 999);
    } else if (!startDate && !endDate) {
      // Default to current month window
      const now = new Date();
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const userId = req.user._id;

    // Fetch Study Plan Sessions in window
    const studySessions = await StudyPlan.find({
      userId,
      scheduledDate: { $gte: start, $lte: end },
    }).populate('subjectId', 'subjectName priorityLevel');

    // Fetch Tasks due in window
    const tasks = await Task.find({
      userId,
      dueDate: { $gte: start, $lte: end },
    }).populate('subjectId', 'subjectName priorityLevel');

    // Fetch Exams scheduled in window
    const subjects = await Subject.find({
      userId,
      examDate: { $gte: start, $lte: end },
    });

    // Format into unified calendar events list
    const events = [];

    studySessions.forEach((s) => {
      events.push({
        id: s._id,
        title: `${s.subjectId ? s.subjectId.subjectName : 'Study'}: ${s.topic}`,
        date: s.scheduledDate,
        startTime: s.startTime,
        endTime: s.endTime,
        type: 'study-session',
        status: s.status,
        generatedBy: s.generatedBy,
        details: s,
      });
    });

    tasks.forEach((t) => {
      events.push({
        id: t._id,
        title: `Task Due: ${t.title}`,
        date: t.dueDate,
        type: 'task',
        status: t.status,
        priority: t.priority,
        details: t,
      });
    });

    subjects.forEach((sub) => {
      events.push({
        id: sub._id,
        title: `EXAM: ${sub.subjectName}`,
        date: sub.examDate,
        type: 'exam',
        priority: sub.priorityLevel,
        details: sub,
      });
    });

    events.sort((a, b) => new Date(a.date) - new Date(b.date));

    return res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    console.error('[Get Calendar Events Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching calendar events',
    });
  }
};

module.exports = {
  getCalendarEvents,
};
