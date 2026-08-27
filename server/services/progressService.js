const StudyPlan = require('../models/StudyPlan');
const Task = require('../models/Task');
const Subject = require('../models/Subject');
const Quiz = require('../models/Quiz');

/**
 * Calculates current and longest study streak for a user.
 * A day is considered active if the user completed at least one study session on that date.
 * @param {string} userId - User MongoDB _id
 * @returns {Promise<Object>} { currentStreak, longestStreak }
 */
const calculateStreak = async (userId) => {
  // Fetch completed study sessions ordered by date descending
  const completedSessions = await StudyPlan.find({
    userId,
    status: 'completed',
  }).sort({ scheduledDate: -1 });

  if (!completedSessions || completedSessions.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Extract unique formatted dates (YYYY-MM-DD)
  const uniqueDates = Array.from(
    new Set(
      completedSessions.map((session) =>
        new Date(session.scheduledDate).toISOString().split('T')[0]
      )
    )
  ).sort().reverse(); // descending order (newest first)

  if (uniqueDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let currentStreak = 0;
  let maxStreak = 0;
  let tempStreak = 0;

  // 1. Calculate Current Streak
  // Check if user studied today or yesterday to maintain active streak
  const isStreakActive = uniqueDates.includes(todayStr) || uniqueDates.includes(yesterdayStr);

  if (isStreakActive) {
    let checkDate = new Date(uniqueDates.includes(todayStr) ? todayStr : yesterdayStr);

    for (let i = 0; i < uniqueDates.length; i++) {
      const dateStr = checkDate.toISOString().split('T')[0];

      if (uniqueDates.includes(dateStr)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // 2. Calculate Longest Streak in history
  const sortedAscendingDates = Array.from(new Set(uniqueDates)).sort();

  if (sortedAscendingDates.length > 0) {
    tempStreak = 1;
    maxStreak = 1;

    for (let i = 1; i < sortedAscendingDates.length; i++) {
      const prevDate = new Date(sortedAscendingDates[i - 1]);
      const currDate = new Date(sortedAscendingDates[i]);

      const diffTime = currDate - prevDate;
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }

      if (tempStreak > maxStreak) {
        maxStreak = tempStreak;
      }
    }
  }

  return {
    currentStreak,
    longestStreak: Math.max(currentStreak, maxStreak),
  };
};

/**
 * Calculates comprehensive progress metrics using real database queries.
 * @param {string} userId - User MongoDB _id
 * @returns {Promise<Object>} Detailed progress analytics object
 */
const getUserProgressMetrics = async (userId) => {
  const today = new Date();

  // Study Sessions Counts
  const totalStudySessions = await StudyPlan.countDocuments({ userId });
  const completedStudySessions = await StudyPlan.countDocuments({ userId, status: 'completed' });
  const pendingSessions = await StudyPlan.countDocuments({ userId, status: 'pending' });
  const missedSessions = await StudyPlan.countDocuments({ userId, status: 'missed' });

  const studyCompletionPercentage = totalStudySessions > 0
    ? Math.round((completedStudySessions / totalStudySessions) * 100)
    : 0;

  // Calculate Total Study Hours (sum durationMinutes of completed sessions / 60)
  const completedSessionsList = await StudyPlan.find({ userId, status: 'completed' });
  const totalMinutes = completedSessionsList.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const totalStudyHours = parseFloat((totalMinutes / 60).toFixed(1));

  // Task Counts
  const totalTasks = await Task.countDocuments({ userId });
  const completedTasks = await Task.countDocuments({ userId, status: 'completed' });
  const pendingTasks = await Task.countDocuments({ userId, status: 'pending' });
  const overdueTasks = await Task.countDocuments({
    userId,
    status: { $ne: 'completed' },
    dueDate: { $lt: today },
  });

  // Streaks
  const { currentStreak, longestStreak } = await calculateStreak(userId);

  // Subject-wise progress breakdown
  const userSubjects = await Subject.find({ userId });
  const subjectWiseProgress = [];

  for (const subject of userSubjects) {
    const subTotal = await StudyPlan.countDocuments({ userId, subjectId: subject._id });
    const subCompleted = await StudyPlan.countDocuments({ userId, subjectId: subject._id, status: 'completed' });
    const subPct = subTotal > 0 ? Math.round((subCompleted / subTotal) * 100) : 0;

    subjectWiseProgress.push({
      subjectId: subject._id,
      subjectName: subject.subjectName,
      priorityLevel: subject.priorityLevel,
      totalSessions: subTotal,
      completedSessions: subCompleted,
      completionPercentage: subPct,
    });
  }

  // Quiz Performance Metrics
  const userQuizzes = await Quiz.find({ userId, takenAt: { $ne: null } }).sort({ takenAt: -1 });
  const totalQuizzesTaken = userQuizzes.length;
  
  let averageQuizScore = 0;
  if (totalQuizzesTaken > 0) {
    const totalScorePct = userQuizzes.reduce((sum, q) => {
      const pct = q.totalQuestions > 0 ? (q.score / q.totalQuestions) * 100 : 0;
      return sum + pct;
    }, 0);
    averageQuizScore = Math.round(totalScorePct / totalQuizzesTaken);
  }

  const recentQuizScores = userQuizzes.slice(0, 5).map((q) => ({
    quizId: q._id,
    title: q.title,
    score: q.score,
    totalQuestions: q.totalQuestions,
    percentage: q.totalQuestions > 0 ? Math.round((q.score / q.totalQuestions) * 100) : 0,
    takenAt: q.takenAt,
  }));

  return {
    studySessions: {
      total: totalStudySessions,
      completed: completedStudySessions,
      pending: pendingSessions,
      missed: missedSessions,
      completionPercentage: studyCompletionPercentage,
      totalStudyHours,
    },
    tasks: {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      overdue: overdueTasks,
    },
    streaks: {
      currentStreak,
      longestStreak,
    },
    subjectWiseProgress,
    quizzes: {
      totalTaken: totalQuizzesTaken,
      averageScore: averageQuizScore,
      recentScores: recentQuizScores,
    },
  };
};

module.exports = {
  calculateStreak,
  getUserProgressMetrics,
};
