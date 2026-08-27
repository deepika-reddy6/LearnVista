const mongoose = require('mongoose');

/**
 * Establishes connection to the MongoDB database using Mongoose.
 * Environment variable MONGO_URI provides the connection string.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[LearnVista DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[LearnVista DB] Connection Error: ${error.message}`);
    // If database connection fails, exit process with failure code 1
    process.exit(1);
  }
};

module.exports = connectDB;
