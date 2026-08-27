const Quiz = require('../models/Quiz');

/**
 * @desc    Get user's taken quiz history
 * @route   GET /api/quiz/history
 * @access  Private
 */
const getQuizHistory = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      userId: req.user._id,
      takenAt: { $ne: null },
    })
      .populate('subjectId', 'subjectName priorityLevel')
      .sort({ takenAt: -1 });

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      data: quizzes,
    });
  } catch (error) {
    console.error('[Get Quiz History Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching quiz history',
    });
  }
};

/**
 * @desc    Get a specific quiz by ID (sanitizes correct answers if not taken yet)
 * @route   GET /api/quiz/:id
 * @access  Private
 */
const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('subjectId', 'subjectName');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found',
      });
    }

    if (quiz.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this quiz',
      });
    }

    // If quiz has not been taken yet, hide correct answers and explanations
    if (!quiz.takenAt) {
      const sanitizedQuestions = quiz.questions.map((q) => ({
        _id: q._id,
        question: q.question,
        options: q.options,
      }));

      return res.status(200).json({
        success: true,
        data: {
          _id: quiz._id,
          title: quiz.title,
          subjectId: quiz.subjectId,
          totalQuestions: quiz.totalQuestions,
          takenAt: quiz.takenAt,
          questions: sanitizedQuestions,
        },
      });
    }

    // If quiz was already submitted, return full results with explanations
    return res.status(200).json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    console.error('[Get Quiz By ID Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching quiz',
    });
  }
};

/**
 * @desc    Submit quiz answers, calculate score, reveal explanations, and save result
 * @route   POST /api/quiz/submit
 * @access  Private
 */
const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !answers || typeof answers !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Please provide quizId and an answers object',
      });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found',
      });
    }

    if (quiz.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit this quiz',
      });
    }

    let calculatedScore = 0;

    // Evaluate answers
    quiz.questions.forEach((q) => {
      const selected = answers[q._id.toString()] || answers[q._id];
      q.selectedAnswer = selected || null;

      if (selected && selected.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
        calculatedScore++;
      }
    });

    quiz.score = calculatedScore;
    quiz.takenAt = new Date();

    const savedQuiz = await quiz.save();

    const percentage = quiz.totalQuestions > 0
      ? Math.round((calculatedScore / quiz.totalQuestions) * 100)
      : 0;

    return res.status(200).json({
      success: true,
      message: 'Quiz submitted and evaluated successfully',
      data: {
        quizId: savedQuiz._id,
        title: savedQuiz.title,
        score: calculatedScore,
        totalQuestions: savedQuiz.totalQuestions,
        percentage,
        takenAt: savedQuiz.takenAt,
        questions: savedQuiz.questions,
      },
    });
  } catch (error) {
    console.error('[Submit Quiz Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error evaluating quiz submission',
    });
  }
};

module.exports = {
  getQuizHistory,
  getQuizById,
  submitQuiz,
};
