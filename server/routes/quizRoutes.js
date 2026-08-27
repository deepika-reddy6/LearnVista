const express = require('express');
const router = express.Router();
const {
  getQuizHistory,
  getQuizById,
  submitQuiz,
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validationMiddleware');

// Protect all quiz routes
router.use(protect);

router.get('/history', getQuizHistory);
router.post('/submit', submitQuiz);
router.get('/:id', validateObjectId('id'), getQuizById);

module.exports = router;
