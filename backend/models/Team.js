const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    logo: {
      type: String,
      default: '',
    },
    colorCode: {
      type: String,
      default: '#3b82f6', // Hex code representing team identity
    },
    captainOrOwner: {
      type: String,
      default: '',
    },
    initialBudget: {
      type: Number,
      required: true,
    },
    remainingBudget: {
      type: Number,
      required: true,
    },
    totalSpent: {
      type: Number,
      default: 0,
    },
    purchasedPlayers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Player',
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Team', teamSchema);
