const express = require('express');
const router = express.Router();
const Team = require('../models/Team');
const Event = require('../models/Event');
const { verifyToken, verifyRole } = require('../middleware/auth');

// @desc    Get all teams for an event
// @route   GET /api/teams
// @access  Private (Admin & Operator)
router.get('/', verifyToken, async (req, res) => {
  const { eventId } = req.query;

  try {
    let queryEventId = eventId;
    if (!queryEventId) {
      // Find active event
      const activeEvent = await Event.findOne({ status: 'LIVE' });
      if (activeEvent) {
        queryEventId = activeEvent._id;
      }
    }

    if (!queryEventId) {
      return res.json({ success: true, data: [] });
    }

    const teams = await Team.find({ eventId: queryEventId }).populate('purchasedPlayers');
    res.json({ success: true, data: teams });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single team
// @route   GET /api/teams/:id
// @access  Private
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('purchasedPlayers');
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }
    res.json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create a team
// @route   POST /api/teams
// @access  Private (Admin only)
router.post('/', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  const { eventId, name, logo, colorCode, captainOrOwner, initialBudget } = req.body;

  try {
    if (!eventId || !name || initialBudget === undefined) {
      return res.status(400).json({ success: false, message: 'Event ID, Team Name, and Initial Budget are required' });
    }

    const existingTeam = await Team.findOne({ eventId, name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingTeam) {
      return res.status(400).json({ success: false, message: 'A team with this name already exists in the event' });
    }

    const team = await Team.create({
      eventId,
      name,
      logo,
      colorCode,
      captainOrOwner,
      initialBudget,
      remainingBudget: initialBudget,
    });

    res.status(201).json({ success: true, data: team });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Update team
// @route   PUT /api/teams/:id
// @access  Private (Admin only)
router.put('/:id', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  const { name, logo, colorCode, captainOrOwner, initialBudget } = req.body;

  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }

    // If budget is updated, recalculate remaining budget
    if (initialBudget !== undefined && initialBudget !== team.initialBudget) {
      const difference = initialBudget - team.initialBudget;
      team.initialBudget = initialBudget;
      team.remainingBudget += difference;
    }

    if (name) team.name = name;
    if (logo !== undefined) team.logo = logo;
    if (colorCode) team.colorCode = colorCode;
    if (captainOrOwner !== undefined) team.captainOrOwner = captainOrOwner;

    const updatedTeam = await team.save();
    res.json({ success: true, data: updatedTeam });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Delete team
// @route   DELETE /api/teams/:id
// @access  Private (Admin only)
router.delete('/:id', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found' });
    }
    await team.deleteOne();
    res.json({ success: true, message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
