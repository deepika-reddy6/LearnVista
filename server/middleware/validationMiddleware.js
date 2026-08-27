const mongoose = require('mongoose');

/**
 * Middleware to validate that request params contain a valid MongoDB ObjectId.
 * @param {string} paramName - Parameter name in req.params (defaults to 'id')
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ID format for parameter '${paramName}'`,
      });
    }
    return next();
  };
};

module.exports = {
  validateObjectId,
};
