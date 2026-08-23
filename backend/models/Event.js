const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    logo: {
      type: String,
      default: '',
    },
    primaryColor: {
      type: String,
      default: '#0b0f19', // Sleek dark metallic background color
    },
    secondaryColor: {
      type: String,
      default: '#f59e0b', // Volley gold accent
    },
    date: {
      type: Date,
      default: Date.now,
    },
    venue: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    startingBudget: {
      type: Number,
      default: 100000, // Starting budget for teams in this event
    },
    status: {
      type: String,
      enum: ['DRAFT', 'READY', 'LIVE', 'COMPLETED'],
      default: 'DRAFT',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Event', eventSchema);
