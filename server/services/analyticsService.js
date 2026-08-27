const User = require('../models/User');
const Subject = require('../models/Subject');
const StudyPlan = require('../models/StudyPlan');
const Task = require('../models/Task');
const Quiz = require('../models/Quiz');
const Note = require('../models/Note');

/**
 * Calculates platform-wide administrative analytics using MongoDB Aggregation pipelines.
 * @returns {Promise<Object>} Global platform analytics KPI object
 */
const getPlatformAnalytics = async () => {
  const totalUsers = await User.countDocuments();
  const totalSubjects = await Subject.countDocuments();
  const totalTasks = await Task.countDocuments();
  const completedTasks = await Task.countDocuments({ status: 'completed' });
  const totalStudySessions = await StudyPlan.countDocuments();
  const completedStudySessions = await StudyPlan.countDocuments({ status: 'completed' });
  const aiGeneratedSessions = await StudyPlan.countDocuments({ generatedBy: 'AI' });
  const totalNotes = await Note.countDocuments();

  // Most Studied Subjects (MongoDB Aggregation)
  const mostStudiedSubjects = await StudyPlan.aggregate([
    { $group: { _id: '$subjectId', sessionCount: { $sum: 1 } } },
    { $sort: { sessionCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'subjects',
        localField: '_id',
        foreignField: '_id',
        as: 'subjectDetails',
      },
    },
    { $unwind: '$subjectDetails' },
    {
      $project: {
        _id: 1,
        sessionCount: 1,
        subjectName: '$subjectDetails.subjectName',
        priorityLevel: '$subjectDetails.priorityLevel',
      },
    },
  ]);

  // Average Quiz Scores
  const quizzes = await Quiz.find({ takenAt: { $ne: null } });
  let averageQuizScore = 0;
  if (quizzes.length > 0) {
    const totalPct = quizzes.reduce((sum, q) => {
      const pct = q.totalQuestions > 0 ? (q.score / q.totalQuestions) * 100 : 0;
      return sum + pct;
    }, 0);
    averageQuizScore = Math.round(totalPct / quizzes.length);
  }

  // Active User Activity Breakdown
  const recentUsers = await User.find().select('-password').sort({ createdAt: -1 }).limit(10);

  return {
    kpi: {
      totalUsers,
      totalSubjects,
      totalTasks,
      completedTasks,
      totalStudySessions,
      completedStudySessions,
      aiGeneratedSessions,
      totalNotes,
      averageQuizScore,
    },
    mostStudiedSubjects,
    recentUsers,
  };
};

module.exports = {
  getPlatformAnalytics,
};
