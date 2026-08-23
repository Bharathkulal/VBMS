const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { verifyToken, verifyRole } = require('../middleware/auth');

// @desc    Get all events
// @route   GET /api/events
// @access  Private (Admin & Operator)
router.get('/', verifyToken, async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get active/LIVE event
// @route   GET /api/events/active
// @access  Public (required by login/operator/presentation screens)
router.get('/active', async (req, res) => {
  try {
    let event = await Event.findOne({ status: 'LIVE' });
    if (!event) {
      // Fallback: get the most recently created ready or live event
      event = await Event.findOne({ status: 'READY' }).sort({ createdAt: -1 });
    }
    if (!event) {
      // Fallback: get any event
      event = await Event.findOne().sort({ createdAt: -1 });
    }
    res.json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create new event
// @route   POST /api/events
// @access  Private (Admin only)
router.post('/', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  const { name, logo, primaryColor, secondaryColor, date, venue, description, startingBudget, status } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ success: false, message: 'Event name is required' });
    }

    // If status is set to LIVE, mark other events as READY or DRAFT
    if (status === 'LIVE') {
      await Event.updateMany({ status: 'LIVE' }, { status: 'READY' });
    }

    const event = await Event.create({
      name,
      logo,
      primaryColor,
      secondaryColor,
      date,
      venue,
      description,
      startingBudget,
      status: status || 'DRAFT',
    });

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin only)
router.put('/:id', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const { status } = req.body;
    if (status === 'LIVE' && event.status !== 'LIVE') {
      // Deactivate any currently active event
      await Event.updateMany({ _id: { $ne: event._id }, status: 'LIVE' }, { status: 'READY' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: updatedEvent });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin only)
router.delete('/:id', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
