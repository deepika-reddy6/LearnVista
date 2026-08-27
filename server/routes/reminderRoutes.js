const express = require('express');
const router = express.Router();
const {
  getReminders,
  createReminder,
  markAsRead,
  deleteReminder,
} = require('../controllers/reminderController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validationMiddleware');

// Protect all reminder routes
router.use(protect);

router
  .route('/')
  .get(getReminders)
  .post(createReminder);

router.put('/:id/read', validateObjectId('id'), markAsRead);
router.delete('/:id', validateObjectId('id'), deleteReminder);

module.exports = router;
