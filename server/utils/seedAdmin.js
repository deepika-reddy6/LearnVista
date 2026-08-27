const User = require('../models/User');

/**
 * Automatically seeds default Admin and Student accounts if they do not already exist in MongoDB.
 * Also ensures existing admin accounts have valid credentials.
 */
const seedAdminUser = async () => {
  try {
    // 1. Seed / Sync Admin Account (admin@learnvista.edu)
    let admin = await User.findOne({ email: 'admin@learnvista.edu' });
    if (!admin) {
      admin = await User.create({
        name: 'System Admin',
        email: 'admin@learnvista.edu',
        password: 'admin123',
        role: 'admin',
      });
    } else {
      admin.role = 'admin';
      admin.password = 'admin123';
      await admin.save();
    }

    // 2. Also Sync admin@example.com if present
    let adminExample = await User.findOne({ email: 'admin@example.com' });
    if (adminExample) {
      adminExample.role = 'admin';
      adminExample.password = 'admin123';
      await adminExample.save();
    }

    // 3. Seed / Sync Student Account (student@learnvista.edu)
    let student = await User.findOne({ email: 'student@learnvista.edu' });
    if (!student) {
      await User.create({
        name: 'Alex Rivers',
        email: 'student@learnvista.edu',
        password: 'student123',
        role: 'user',
      });
    } else {
      student.password = 'student123';
      await student.save();
    }
  } catch (error) {
    console.error('[LearnVista Seeder Error]:', error.message);
  }
};

module.exports = seedAdminUser;
