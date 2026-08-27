const express = require('express');
const router = express.Router();
const {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
} = require('../controllers/subjectController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validationMiddleware');

// Protect all subject routes with JWT authentication
router.use(protect);

router
  .route('/')
  .get(getSubjects)
  .post(createSubject);

router
  .route('/:id')
  .put(validateObjectId('id'), updateSubject)
  .delete(validateObjectId('id'), deleteSubject);

module.exports = router;
