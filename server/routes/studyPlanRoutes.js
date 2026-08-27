const express = require('express');
const router = express.Router();
const {
  getStudyPlans,
  createStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
} = require('../controllers/studyPlanController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validationMiddleware');

// Protect all study plan routes
router.use(protect);

router
  .route('/')
  .get(getStudyPlans)
  .post(createStudyPlan);

router
  .route('/:id')
  .put(validateObjectId('id'), updateStudyPlan)
  .delete(validateObjectId('id'), deleteStudyPlan);

module.exports = router;
