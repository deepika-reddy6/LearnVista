const progressService = require('../services/progressService');

/**
 * @desc    Get real-time student study progress and analytics metrics
 * @route   GET /api/progress
 * @access  Private
 */
const getProgress = async (req, res) => {
  try {
    const metrics = await progressService.getUserProgressMetrics(req.user._id);

    return res.status(200).json({
      success: true,
      message: 'Progress analytics fetched successfully',
      data: metrics,
    });
  } catch (error) {
    console.error('[Get Progress Controller Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching progress analytics',
    });
  }
};

module.exports = {
  getProgress,
};
