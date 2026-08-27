const express = require('express');
const router = express.Router();
const {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validationMiddleware');

// Protect all note routes
router.use(protect);

router
  .route('/')
  .get(getNotes)
  .post(createNote);

router
  .route('/:id')
  .get(validateObjectId('id'), getNoteById)
  .put(validateObjectId('id'), updateNote)
  .delete(validateObjectId('id'), deleteNote);

module.exports = router;
