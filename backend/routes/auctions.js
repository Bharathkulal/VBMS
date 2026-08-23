const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Player = require('../models/Player');
const Team = require('../models/Team');
const AuctionHistory = require('../models/AuctionHistory');
const { verifyToken, verifyRole } = require('../middleware/auth');

// @desc    Mark player as SOLD
// @route   POST /api/auctions/sold
// @access  Private (Admin & Operator)
router.post('/sold', verifyToken, async (req, res) => {
  const { playerId, teamId, soldPrice } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (!playerId || !teamId || soldPrice === undefined) {
      return res.status(400).json({ success: false, message: 'Player ID, Team ID, and Sold Price are required' });
    }

    if (soldPrice < 0) {
      return res.status(400).json({ success: false, message: 'Sold price cannot be negative' });
    }

    // Find Player
    const player = await Player.findById(playerId).session(session);
    if (!player) {
      return res.status(404).json({ success: false, message: 'Player not found' });
    }

    // Find Team
    const team = await Team.findById(teamId).session(session);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Selected team does not exist' });
    }

    if (team.eventId.toString() !== player.eventId.toString()) {
      return res.status(400).json({ success: false, message: 'Player and Team belong to different events' });
    }

    // Validate budget
    if (team.remainingBudget < soldPrice) {
      return res.status(400).json({
        success: false,
        message: `Insufficient budget! Team '${team.name}' has ₹${team.remainingBudget.toLocaleString()} left, but bid was ₹${soldPrice.toLocaleString()}`,
      });
    }

    // If player was already sold, we need to revert previous sale budget changes first
    if (player.status === 'SOLD' && player.soldTeam) {
      const prevTeam = await Team.findById(player.soldTeam).session(session);
      if (prevTeam) {
        prevTeam.remainingBudget += player.soldPrice;
        prevTeam.totalSpent -= player.soldPrice;
        prevTeam.purchasedPlayers = prevTeam.purchasedPlayers.filter(
          (id) => id.toString() !== player._id.toString()
        );
        await prevTeam.save({ session });
      }
    }

    // Update Team budget and player list
    team.remainingBudget -= soldPrice;
    team.totalSpent += soldPrice;
    if (!team.purchasedPlayers.includes(player._id)) {
      team.purchasedPlayers.push(player._id);
    }
    await team.save({ session });

    // Update Player status
    player.status = 'SOLD';
    player.soldTeam = team._id;
    player.soldPrice = soldPrice;
    await player.save({ session });

    // Record History
    const history = await AuctionHistory.create(
      [
        {
          eventId: player.eventId,
          player: player._id,
          team: team._id,
          status: 'SOLD',
          price: soldPrice,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    // Populate and return updated player
    const updatedPlayer = await Player.findById(player._id).populate('soldTeam');
    res.json({ success: true, data: updatedPlayer, history: history[0] });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Mark player as UNSOLD
// @route   POST /api/auctions/unsold
// @access  Private (Admin & Operator)
router.post('/unsold', verifyToken, async (req, res) => {
  const { playerId } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (!playerId) {
      return res.status(400).json({ success: false, message: 'Player ID is required' });
    }

    const player = await Player.findById(playerId).session(session);
    if (!player) {
      return res.status(404).json({ success: false, message: 'Player not found' });
    }

    // If player was previously sold, refund the budget to the team
    if (player.status === 'SOLD' && player.soldTeam) {
      const team = await Team.findById(player.soldTeam).session(session);
      if (team) {
        team.remainingBudget += player.soldPrice;
        team.totalSpent -= player.soldPrice;
        team.purchasedPlayers = team.purchasedPlayers.filter(
          (id) => id.toString() !== player._id.toString()
        );
        await team.save({ session });
      }
    }

    player.status = 'UNSOLD';
    player.soldTeam = null;
    player.soldPrice = 0;
    await player.save({ session });

    // Record History
    const history = await AuctionHistory.create(
      [
        {
          eventId: player.eventId,
          player: player._id,
          team: null,
          status: 'UNSOLD',
          price: 0,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    const updatedPlayer = await Player.findById(player._id);
    res.json({ success: true, data: updatedPlayer, history: history[0] });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get auction transaction logs for an event
// @route   GET /api/auctions/history
// @access  Private
router.get('/history', verifyToken, async (req, res) => {
  const { eventId } = req.query;

  try {
    let queryEventId = eventId;
    if (!queryEventId) {
      const activeEvent = await Event.findOne({ status: 'LIVE' });
      if (activeEvent) queryEventId = activeEvent._id;
    }

    if (!queryEventId) {
      return res.json({ success: true, data: [] });
    }

    const history = await AuctionHistory.find({ eventId: queryEventId })
      .populate('player')
      .populate('team')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Revert player to AVAILABLE status
// @route   POST /api/auctions/reset-player
// @access  Private (Admin & Operator)
router.post('/reset-player', verifyToken, async (req, res) => {
  const { playerId } = req.body;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const player = await Player.findById(playerId).session(session);
    if (!player) {
      return res.status(404).json({ success: false, message: 'Player not found' });
    }

    // Refund budget if previously sold
    if (player.status === 'SOLD' && player.soldTeam) {
      const team = await Team.findById(player.soldTeam).session(session);
      if (team) {
        team.remainingBudget += player.soldPrice;
        team.totalSpent -= player.soldPrice;
        team.purchasedPlayers = team.purchasedPlayers.filter(
          (id) => id.toString() !== player._id.toString()
        );
        await team.save({ session });
      }
    }

    player.status = 'AVAILABLE';
    player.soldTeam = null;
    player.soldPrice = 0;
    await player.save({ session });

    // Delete history rows for this player in this session
    await AuctionHistory.deleteMany({ player: player._id }).session(session);

    await session.commitTransaction();
    session.endSession();

    const updatedPlayer = await Player.findById(player._id);
    res.json({ success: true, data: updatedPlayer });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
