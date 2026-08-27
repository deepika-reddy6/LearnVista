const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const studyPlanRoutes = require('./routes/studyPlanRoutes');
const aiRoutes = require('./routes/aiRoutes');
const taskRoutes = require('./routes/taskRoutes');
const progressRoutes = require('./routes/progressRoutes');
const quizRoutes = require('./routes/quizRoutes');
const noteRoutes = require('./routes/noteRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const adminRoutes = require('./routes/adminRoutes');
const initReminderJob = require('./jobs/reminderJob');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const seedAdminUser = require('./utils/seedAdmin');

// Load environment variables from .env file
dotenv.config();

// Connect to Database and Seed Admin User
connectDB().then(() => {
  seedAdminUser();
});

// Initialize Background Reminder Cron Job
initReminderJob();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/studyplan', studyPlanRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/admin', adminRoutes);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    success: true,
    message: 'LearnVista API is running',
    database: dbStatus
  });
});

// Root Route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to LearnVista API'
  });
});

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Server Port Configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[LearnVista Backend] Server is running on port ${PORT}`);
});










