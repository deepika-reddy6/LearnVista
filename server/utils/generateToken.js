const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT token containing the user's MongoDB _id payload.
 * Expires in 30 days.
 * @param {string} id - User MongoDB _id
 * @returns {string} Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

module.exports = generateToken;
