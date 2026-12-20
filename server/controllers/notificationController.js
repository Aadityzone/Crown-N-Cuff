const Notification = require('../models/Notification');
const PushToken = require('../models/PushToken');

const registerPushToken = async (req, res) => {
  try {
    const { token, platform = 'web' } = req.body;

    if (!token) {
      return res.status(400).json({
        message: 'Push notification token is required',
      });
    }

    const pushToken = await PushToken.findOneAndUpdate(
      { token },
      {
        user: req.user._id,
        token,
        platform,
        active: true,
        lastUsedAt: new Date(),
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Push notification token registered',
      tokenId: pushToken._id,
    });
  } catch (error) {
    console.error(
      'Register push token error:',
      error.message
    );

    res.status(500).json({
      message: 'Failed to register push notification token',
    });
  }
};

const removePushToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        message: 'Push notification token is required',
      });
    }

    await PushToken.findOneAndUpdate(
      {
        token,
        user: req.user._id,
      },
      {
        active: false,
      }
    );

    res.status(200).json({
      success: true,
      message: 'Push notification token removed',
    });
  } catch (error) {
    console.error(
      'Remove push token error:',
      error.message
    );

    res.status(500).json({
      message: 'Failed to remove push notification token',
    });
  }
};

/*
 * Create an in-app notification.
 *
 * This is our browser-independent fallback.
 */
const createNotification = async ({
  userId,
  type = 'general',
  title,
  message,
  orderId = null,
}) => {
  if (!userId || !title || !message) {
    throw new Error(
      'userId, title and message are required'
    );
  }

  return Notification.create({
    user: userId,
    type,
    title,
    message,
    orderId,
  });
};

/*
 * Get current user's notifications.
 */
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false,
    });

    res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error(
      'Get notifications error:',
      error.message
    );

    res.status(500).json({
      message: 'Failed to get notifications',
    });
  }
};

/*
 * Mark one notification as read.
 */
const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      {
        read: true,
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found',
      });
    }

    res.status(200).json({
      success: true,
      notification,
    });
  } catch (error) {
    console.error(
      'Mark notification read error:',
      error.message
    );

    res.status(500).json({
      message: 'Failed to update notification',
    });
  }
};

/*
 * Mark all notifications as read.
 */
const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        user: req.user._id,
        read: false,
      },
      {
        read: true,
      }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error(
      'Mark all notifications read error:',
      error.message
    );

    res.status(500).json({
      message: 'Failed to update notifications',
    });
  }
};

module.exports = {
  registerPushToken,
  removePushToken,
  createNotification,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};