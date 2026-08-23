const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    serialNumber: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    photo: {
      type: String,
      default: '',
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      default: 'Male',
    },
    height: {
      type: String,
      required: true, // e.g. "6'1\""
    },
    weight: {
      type: String,
      default: '', // e.g. "75 kg"
    },
    jerseyNumber: {
      type: Number,
      required: true,
    },
    position: {
      type: String,
      enum: ['Setter', 'Outside Hitter', 'Opposite', 'Middle Blocker', 'Libero'],
      required: true,
    },
    college: {
      type: String,
      default: '',
    },
    district: {
      type: String,
      default: '',
    },
    state: {
      type: String,
      default: '',
    },
    experience: {
      type: String,
      default: '',
    },
    previousTeam: {
      type: String,
      default: '',
    },
    achievements: {
      type: String,
      default: '',
    },
    matchesPlayed: {
      type: Number,
      default: 0,
    },
    // Ratings out of 100
    attackRating: {
      type: Number,
      default: 0,
    },
    defenseRating: {
      type: Number,
      default: 0,
    },
    blockingRating: {
      type: Number,
      default: 0,
    },
    servingRating: {
      type: Number,
      default: 0,
    },
    overallRating: {
      type: Number,
      default: 0,
    },
    basePrice: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'SOLD', 'UNSOLD', 'HIDDEN'],
      default: 'AVAILABLE',
    },
    soldTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    soldPrice: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compounded index to make serialNumber unique per Event
playerSchema.index({ eventId: 1, serialNumber: 1 }, { unique: true });

module.exports = mongoose.model('Player', playerSchema);
