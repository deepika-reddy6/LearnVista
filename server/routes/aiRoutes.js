const express = require('express');
const router = express.Router();
const {
  generateSchedule,
  generateQuiz,
  summarizeNotes,
} = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

// Protect all AI routes
router.use(protect);

router.post('/generate-schedule', generateSchedule);
router.post('/quiz', generateQuiz);
router.post('/summarize-notes', summarizeNotes);

module.exports = router;
