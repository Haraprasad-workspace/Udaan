import express from 'express';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /api/notifications
router.get('/', protect, async (req, res) => {
  try {
    const notifications = await Notification.find({
      $or: [
        { recipient: req.user._id },
        { recipient: { $exists: false }, targetRole: { $in: ['all', req.user.role] } },
        { recipient: null, targetRole: { $in: ['all', req.user.role] } },
      ],
    })
      .populate('event', 'title')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);

    const enriched = notifications.map((n) => ({
      ...n.toObject(),
      isRead: n.readBy.some((id) => String(id) === String(req.user._id)),
    }));

    res.json({ notifications: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/notifications
router.post('/', protect, authorize('admin', 'event_manager'), async (req, res) => {
  try {
    const { title, message, type = 'announcement', targetRole = 'all', eventId } = req.body;
    if (!title || !message) {
      return res.status(400).json({ message: 'Title and message are required' });
    }

    const notification = await Notification.create({
      title,
      message,
      type,
      targetRole,
      event: eventId || undefined,
      createdBy: req.user._id,
    });

    const populated = await Notification.findById(notification._id)
      .populate('event', 'title')
      .populate('createdBy', 'name role');

    res.status(201).json({ notification: populated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/notifications/read-all
router.put('/read-all', protect, async (req, res) => {
  try {
    await Notification.updateMany(
      {
        $or: [
          { recipient: req.user._id },
          { recipient: { $exists: false }, targetRole: { $in: ['all', req.user.role] } },
          { recipient: null, targetRole: { $in: ['all', req.user.role] } },
        ],
        readBy: { $ne: req.user._id },
      },
      { $addToSet: { readBy: req.user._id } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/notifications/:id/read
router.put('/:id/read', protect, async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { readBy: req.user._id } },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json({ notification });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
