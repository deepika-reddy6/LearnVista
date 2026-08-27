const Task = require('../models/Task');
const Subject = require('../models/Subject');

/**
 * @desc    Get all tasks for the authenticated user (supports search, filter, sort)
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res) => {
  try {
    const { search, status, priority, subjectId, isOverdue } = req.query;

    const query = { userId: req.user._id };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (status && ['pending', 'in-progress', 'completed'].includes(status)) {
      query.status = status;
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      query.priority = priority;
    }

    if (subjectId) {
      query.subjectId = subjectId;
    }

    const tasks = await Task.find(query)
      .populate('subjectId', 'subjectName priorityLevel')
      .sort({ dueDate: 1 });

    const today = new Date();

    // Map tasks to compute real-time isOverdue status
    const formattedTasks = tasks.map((task) => {
      const taskDueDate = new Date(task.dueDate);
      const overdue = taskDueDate < today && task.status !== 'completed';

      return {
        ...task.toObject(),
        isOverdue: overdue,
      };
    });

    // Optional filter by overdue status
    const finalTasks = isOverdue === 'true'
      ? formattedTasks.filter((t) => t.isOverdue)
      : formattedTasks;

    return res.status(200).json({
      success: true,
      count: finalTasks.length,
      data: finalTasks,
    });
  } catch (error) {
    console.error('[Get Tasks Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching tasks',
    });
  }
};

/**
 * @desc    Create a new study task
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, subjectId, priority, status } = req.body;

    if (!title || !dueDate || !subjectId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, dueDate, and subjectId',
      });
    }

    // Verify subject exists and belongs to user
    const subject = await Subject.findById(subjectId);
    if (!subject || subject.userId.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found or does not belong to user',
      });
    }

    const parsedDueDate = new Date(dueDate);
    if (isNaN(parsedDueDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid dueDate format',
      });
    }

    const task = await Task.create({
      userId: req.user._id,
      subjectId,
      title,
      description: description || '',
      dueDate: parsedDueDate,
      priority: priority && ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      status: status && ['pending', 'in-progress', 'completed'].includes(status) ? status : 'pending',
    });

    const populatedTask = await task.populate('subjectId', 'subjectName priorityLevel');

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: populatedTask,
    });
  } catch (error) {
    console.error('[Create Task Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating task',
    });
  }
};

/**
 * @desc    Update a task (e.g. title, priority, status, due date)
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Ownership check
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task',
      });
    }

    const { title, description, dueDate, subjectId, priority, status } = req.body;

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate) {
      const parsedDueDate = new Date(dueDate);
      if (isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid dueDate format',
        });
      }
      task.dueDate = parsedDueDate;
    }

    if (subjectId) {
      const subject = await Subject.findById(subjectId);
      if (!subject || subject.userId.toString() !== req.user._id.toString()) {
        return res.status(404).json({
          success: false,
          message: 'Subject not found or does not belong to user',
        });
      }
      task.subjectId = subjectId;
    }

    if (priority && ['low', 'medium', 'high'].includes(priority)) {
      task.priority = priority;
    }

    if (status && ['pending', 'in-progress', 'completed'].includes(status)) {
      task.status = status;
    }

    const updatedTask = await task.save();
    const populated = await updatedTask.populate('subjectId', 'subjectName priorityLevel');

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: populated,
    });
  } catch (error) {
    console.error('[Update Task Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating task',
    });
  }
};

/**
 * @desc    Delete a task
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Ownership check
    if (task.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task',
      });
    }

    await task.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('[Delete Task Error]:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error deleting task',
    });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
