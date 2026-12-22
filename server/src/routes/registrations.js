import express from 'express';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { generateQrToken, generateQrDataUrl } from '../utils/qr.js';

const router = express.Router();

// POST /api/registrations - register for an event (individual or team)
router.post('/', protect, async (req, res) => {
  try {
    const { eventId, registrationType = 'individual', teamName = '', teamMembers = [] } = req.body;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.status === 'cancelled' || event.status === 'completed') {
      return res.status(400).json({ message: `Registration is closed (${event.status})` });
    }

    if (event.registrationDeadline && new Date(event.registrationDeadline) < new Date()) {
      return res.status(400).json({ message: 'Registration deadline has passed' });
    }

    if (event.registrationType !== 'both' && event.registrationType !== registrationType) {
      return res.status(400).json({
        message: `This event only accepts ${event.registrationType} registrations`,
      });
    }

    const existing = await Registration.findOne({ event: event._id, user: req.user._id });
    if (existing && existing.status !== 'cancelled') {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }

    const activeCount = await Registration.countDocuments({
      event: event._id,
      status: { $ne: 'cancelled' },
    });

    if (activeCount >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event registration limit reached' });
    }

    if (registrationType === 'team') {
      if (!teamName.trim()) {
        return res.status(400).json({ message: 'Team name is required for team registration' });
      }
      const totalMembers = 1 + (Array.isArray(teamMembers) ? teamMembers.length : 0);
      if (totalMembers < event.minTeamSize || totalMembers > event.maxTeamSize) {
        return res.status(400).json({
          message: `Team size (including leader) must be between ${event.minTeamSize} and ${event.maxTeamSize}`,
        });
      }
    }

    if (existing && existing.status === 'cancelled') {
      await existing.deleteOne();
    }

    const registration = new Registration({
      event: event._id,
      user: req.user._id,
      registrationType,
      teamName: registrationType === 'team' ? teamName.trim() : '',
      teamMembers: registrationType === 'team' ? teamMembers : [],
      status: 'confirmed',
    });

    const qrToken = generateQrToken(registration._id, event._id, req.user._id);
    const qrCodeDataUrl = await generateQrDataUrl(qrToken);
    registration.qrToken = qrToken;
    registration.qrCodeDataUrl = qrCodeDataUrl;

    await registration.save();

    await Notification.create({
      title: `Registered: ${event.title}`,
      message: `Your registration for ${event.title} is confirmed! Your QR pass is ready.`,
      type: 'registration',
      recipient: req.user._id,
      event: event._id,
      createdBy: req.user._id,
    });

    const populated = await Registration.findById(registration._id)
      .populate('event', 'title category date venue status rounds')
      .populate('user', 'name email phone organization');

    res.status(201).json({ registration: populated });
  } catch (err) {
    res.status(400).json({ message: err.message || 'Registration failed' });
  }
});

// GET /api/registrations/my
router.get('/my', protect, async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event', 'title category date venue status registrationType minTeamSize maxTeamSize rounds')
      .sort({ createdAt: -1 });

    res.json({ registrations });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/registrations/event/:eventId
router.get(
  '/event/:eventId',
  protect,
  authorize('admin', 'event_manager', 'volunteer'),
  async (req, res) => {
    try {
      const registrations = await Registration.find({ event: req.params.eventId })
        .populate('user', 'name email phone organization')
        .populate('checkedInBy', 'name email')
        .sort({ createdAt: -1 });

      res.json({ registrations });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PUT /api/registrations/:id/team
router.put('/:id/team', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('event');
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (String(registration.user) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this team' });
    }

    const { teamName, teamMembers } = req.body;
    if (registration.registrationType !== 'team') {
      return res.status(400).json({ message: 'Only team registrations can manage team members' });
    }

    const totalMembers = 1 + (Array.isArray(teamMembers) ? teamMembers.length : 0);
    if (
      totalMembers < registration.event.minTeamSize ||
      totalMembers > registration.event.maxTeamSize
    ) {
      return res.status(400).json({
        message: `Team size (including leader) must be between ${registration.event.minTeamSize} and ${registration.event.maxTeamSize}`,
      });
    }

    if (teamName) registration.teamName = teamName.trim();
    if (Array.isArray(teamMembers)) registration.teamMembers = teamMembers;
    await registration.save();

    const populated = await Registration.findById(registration._id)
      .populate('event', 'title category date venue status minTeamSize maxTeamSize')
      .populate('user', 'name email phone organization');

    res.json({ registration: populated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/registrations/:id/round
router.put('/:id/round', protect, authorize('admin', 'event_manager'), async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ message: 'Registration not found' });

    if (req.body.currentRound !== undefined) registration.currentRound = req.body.currentRound;
    if (req.body.status !== undefined) registration.status = req.body.status;
    await registration.save();

    res.json({ registration });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/registrations/:id - cancel registration
router.delete('/:id', protect, async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) return res.status(404).json({ message: 'Registration not found' });

    if (
      String(registration.user) !== String(req.user._id) &&
      !['admin', 'event_manager'].includes(req.user.role)
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    registration.status = 'cancelled';
    await registration.save();

    res.json({ message: 'Registration cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
