const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const StudyPlan = require('../models/StudyPlan');
const Task = require('../models/Task');
const Subject = require('../models/Subject');

/**
 * Initializes background cron job for automatic in-app study reminders.
 * Runs every 5 minutes safely without crashing the main application thread.
 */
const initReminderJob = () => {
  // Schedule cron job to execute every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      const now = new Date();

      // 1. Check upcoming Study Plan Sessions (scheduled in next 60 minutes)
      const upcomingSessions = await StudyPlan.find({
        status: 'pending',
        scheduledDate: {
          $gte: now,
          $lte: new Date(now.getTime() + 60 * 60 * 1000),
        },
      });

      for (const session of upcomingSessions) {
        const message = `Upcoming Study Session: "${session.topic}" starting at ${session.startTime}`;
        
        // Prevent duplicate pending reminders for same session
        const exists = await Reminder.findOne({
          userId: session.userId,
          message,
          status: 'pending',
        });

        if (!exists) {
          await Reminder.create({
            userId: session.userId,
            message,
            remindAt: session.scheduledDate,
            type: 'study-session',
            status: 'pending',
          });
        }
      }

      // 2. Check pending Tasks due within 24 hours
      const dueTasks = await Task.find({
        status: { $ne: 'completed' },
        dueDate: {
          $gte: now,
          $lte: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        },
      });

      for (const task of dueTasks) {
        const message = `Task Due Soon: "${task.title}" is due by ${new Date(task.dueDate).toLocaleTimeString()}`;

        const exists = await Reminder.findOne({
          userId: task.userId,
          relatedTaskId: task._id,
          status: 'pending',
        });

        if (!exists) {
          await Reminder.create({
            userId: task.userId,
            relatedTaskId: task._id,
            message,
            remindAt: task.dueDate,
            type: 'task',
            status: 'pending',
          });
        }
      }

      // 3. Check upcoming Subject Exams within 3 days
      const upcomingExams = await Subject.find({
        examDate: {
          $gte: now,
          $lte: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        },
      });

      for (const subject of upcomingExams) {
        const daysLeft = Math.ceil((new Date(subject.examDate) - now) / (1000 * 60 * 60 * 24));
        const message = `Exam Alert: ${subject.subjectName} exam is in ${daysLeft} day(s)!`;

        const exists = await Reminder.findOne({
          userId: subject.userId,
          message,
          status: 'pending',
        });

        if (!exists) {
          await Reminder.create({
            userId: subject.userId,
            message,
            remindAt: subject.examDate,
            type: 'exam',
            status: 'pending',
          });
        }
      }

    } catch (error) {
      console.error('[Reminder Job Error]:', error.message);
    }
  });

  console.log('[LearnVista Jobs] In-app Reminder Cron Job Initialized (Every 5 mins)');
};

module.exports = initReminderJob;
