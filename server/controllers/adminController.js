const User = require('../models/User');
const analyticsService = require('../services/analyticsService');

/**
 * @desc    Get platform-wide admin analytics & KPIs
 * @route   GET /api/admin/analytics
 * @access  Private/Admin
 */
const getAdminAnalytics = async (req, res) => {
  try {
    const analytics = await analyticsService.getPlatformAnalytics();

    return res.status(200).json({
      success: true,
      message: 'Admin platform analytics fetched successfully',
      data: analytics,
    });
  } catch (error) {
    console.error('[Admin Analytics Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching admin analytics',
    });
  }
};

/**
 * @desc    Get all platform users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error('[Admin Get All Users Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching users',
    });
  }
};

/**
 * @desc    Update user role (e.g., promote to admin or demote to user)
 * @route   PUT /api/admin/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified. Use "user" or "admin".',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    user.role = role;
    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: `User role updated to ${role} successfully`,
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error('[Admin Update User Role Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating user role',
    });
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Administrators cannot delete their own account',
      });
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('[Admin Delete User Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting user',
    });
  }
};

module.exports = {
  getAdminAnalytics,
  getAllUsers,
  updateUserRole,
  deleteUser,
};
