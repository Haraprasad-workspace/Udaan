import express from 'express';
import Registration from '../models/Registration.js';
import { protect, authorize } from '../middleware/auth.js';
import { verifyQrToken } from '../utils/qr.js';

const router = express.Router();

// POST /api/attendance/scan
router.post(
  '/scan',
  protect,
  authorize('admin', 'event_manager', 'volunteer'),
  async (req, res) => {
    try {
      const { qrToken, eventId } = req.body;
      const verified = verifyQrToken(qrToken);
      if (!verified.valid) {
        return res.status(400).json({ message: verified.reason || 'Invalid QR code' });
      }

      if (eventId && verified.eventId !== eventId) {
        return res.status(400).json({
          message: 'QR code belongs to a different event than the one currently selected',
        });
      }

      const registration = await Registration.findById(verified.registrationId)
        .populate('user', 'name email phone organization')
        .populate('event', 'title venue date');

      if (!registration) {
        return res.status(404).json({ message: 'Registration record not found' });
      }

      if (registration.status === 'cancelled') {
        return res.status(400).json({ message: 'This registration was cancelled' });
      }

      if (registration.checkedIn) {
        return res.status(409).json({
          message: 'Duplicate scan: Participant is already checked in!',
          alreadyCheckedIn: true,
          checkedInAt: registration.checkedInAt,
          registration,
        });
      }

      registration.checkedIn = true;
      registration.checkedInAt = new Date();
      registration.checkedInBy = req.user._id;
      await registration.save();

      res.json({
        message: `Attendance marked for ${registration.user.name}`,
        registration,
      });
    } catch (err) {
      res.status(500).json({ message: err.message || 'QR scan failed' });
    }
  }
);

// POST /api/attendance/manual/:registrationId
router.post(
  '/manual/:registrationId',
  protect,
  authorize('admin', 'event_manager', 'volunteer'),
  async (req, res) => {
    try {
      const registration = await Registration.findById(req.params.registrationId)
        .populate('user', 'name email phone organization')
        .populate('event', 'title venue date');

      if (!registration) {
        return res.status(404).json({ message: 'Registration not found' });
      }

      if (registration.status === 'cancelled') {
        return res.status(400).json({ message: 'Cannot check in a cancelled registration' });
      }

      if (registration.checkedIn) {
        return res.status(409).json({
          message: 'Participant is already checked in',
          alreadyCheckedIn: true,
          checkedInAt: registration.checkedInAt,
          registration,
        });
      }

      registration.checkedIn = true;
      registration.checkedInAt = new Date();
      registration.checkedInBy = req.user._id;
      await registration.save();

      res.json({
        message: `Attendance marked for ${registration.user.name}`,
        registration,
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// GET /api/attendance/event/:eventId
router.get(
  '/event/:eventId',
  protect,
  authorize('admin', 'event_manager', 'volunteer'),
  async (req, res) => {
    try {
      const registrations = await Registration.find({
        event: req.params.eventId,
        status: { $ne: 'cancelled' },
      })
        .populate('user', 'name email phone organization')
        .populate('checkedInBy', 'name')
        .sort({ checkedIn: -1, checkedInAt: -1, createdAt: -1 });

      const total = registrations.length;
      const checkedInCount = registrations.filter((r) => r.checkedIn).length;

      res.json({
        summary: {
          total,
          checkedIn: checkedInCount,
          pending: total - checkedInCount,
        },
        registrations,
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

export default router;
