const Notification = require('../models/Notification');
const { successResponse } = require('../utils/apiResponse');

// Get notifications for current user
const getNotifications = async (req, res, next) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;

    const notifications = await Notification.find({
      $or: [
        { targetRoles: userRole },
        { targetUserId: userId },
        { targetRoles: { $size: 0 } },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = notifications.filter(
      (n) => !n.isRead && (!n.readBy || !n.readBy.some((id) => id.toString() === userId.toString()))
    ).length;

    return successResponse(res, { notifications, unreadCount });
  } catch (err) {
    next(err);
  }
};

// Mark single notification as read
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (notification) {
      notification.isRead = true;
      if (!notification.readBy) notification.readBy = [];
      if (!notification.readBy.includes(req.user._id)) {
        notification.readBy.push(req.user._id);
      }
      await notification.save();
    }
    return successResponse(res, null, 'Marked as read');
  } catch (err) {
    next(err);
  }
};

// Mark all as read
const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { $or: [{ targetRoles: req.user.role }, { targetUserId: req.user._id }] },
      { $set: { isRead: true }, $addToSet: { readBy: req.user._id } }
    );
    return successResponse(res, null, 'All notifications marked as read');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
