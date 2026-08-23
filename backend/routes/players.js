const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Player = require('../models/Player');
const Event = require('../models/Event');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Helper to pad serial numbers to 3 digits (e.g. "27" -> "027")
const padSerialNumber = (numStr) => {
  const parsed = parseInt(numStr, 10);
  if (isNaN(parsed)) return numStr.trim();
  return parsed.toString().padStart(3, '0');
};

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(
      null,
      `player-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Images only (jpeg, jpg, png, webp)!'));
    }
  },
});

// @desc    Upload profile picture
// @route   POST /api/players/upload
// @access  Private (Admin & Operator)
router.post('/upload', verifyToken, upload.single('photo'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }
    const relativePath = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: relativePath });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get all players for an event (with filters)
// @route   GET /api/players
// @access  Private
router.get('/', verifyToken, async (req, res) => {
  const { eventId, search, status, position } = req.query;

  try {
    let queryEventId = eventId;
    if (!queryEventId) {
      const activeEvent = await Event.findOne({ status: 'LIVE' });
      if (activeEvent) queryEventId = activeEvent._id;
    }

    if (!queryEventId) {
      return res.json({ success: true, data: [] });
    }

    const query = { eventId: queryEventId };

    if (status) {
      query.status = status;
    }
    if (position) {
      query.position = position;
    }
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      const paddedSearch = padSerialNumber(search);
      query.$or = [
        { name: searchRegex },
        { college: searchRegex },
        { serialNumber: paddedSearch },
        { serialNumber: search },
      ];
    }

    const players = await Player.find(query).populate('soldTeam').sort({ serialNumber: 1 });
    res.json({ success: true, data: players });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single player by Serial Number (auto pads input)
// @route   GET /api/players/serial/:serialNumber
// @access  Private
router.get('/serial/:serialNumber', verifyToken, async (req, res) => {
  const { eventId } = req.query;
  const rawSerial = req.params.serialNumber;
  const paddedSerial = padSerialNumber(rawSerial);

  try {
    let queryEventId = eventId;
    if (!queryEventId) {
      const activeEvent = await Event.findOne({ status: 'LIVE' });
      if (activeEvent) queryEventId = activeEvent._id;
    }

    if (!queryEventId) {
      return res.status(400).json({ success: false, message: 'No active event session found' });
    }

    // Try finding padded, else fallback to raw
    let player = await Player.findOne({ eventId: queryEventId, serialNumber: paddedSerial }).populate('soldTeam');
    if (!player) {
      player = await Player.findOne({ eventId: queryEventId, serialNumber: rawSerial }).populate('soldTeam');
    }

    if (!player) {
      return res.status(404).json({ success: false, message: `Player #${paddedSerial} not found` });
    }

    res.json({ success: true, data: player });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Get single player by ID
// @route   GET /api/players/:id
// @access  Private
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const player = await Player.findById(req.params.id).populate('soldTeam');
    if (!player) {
      return res.status(404).json({ success: false, message: 'Player not found' });
    }
    res.json({ success: true, data: player });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Create player
// @route   POST /api/players
// @access  Private (Admin only)
router.post('/', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  const { eventId, serialNumber } = req.body;

  try {
    if (!eventId || !serialNumber || !req.body.name) {
      return res.status(400).json({ success: false, message: 'Event ID, Serial Number, and Name are required' });
    }

    const paddedSerial = padSerialNumber(serialNumber);

    // Validate unique serial number in this event
    const existingPlayer = await Player.findOne({ eventId, serialNumber: paddedSerial });
    if (existingPlayer) {
      return res.status(400).json({ success: false, message: `Serial Number #${paddedSerial} is already taken in this event` });
    }

    const playerFields = {
      ...req.body,
      serialNumber: paddedSerial,
    };

    const player = await Player.create(playerFields);
    res.status(201).json({ success: true, data: player });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Update player
// @route   PUT /api/players/:id
// @access  Private (Admin only)
router.put('/:id', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  const { serialNumber } = req.body;

  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      return res.status(404).json({ success: false, message: 'Player not found' });
    }

    if (serialNumber && serialNumber !== player.serialNumber) {
      const paddedSerial = padSerialNumber(serialNumber);
      const existingPlayer = await Player.findOne({ eventId: player.eventId, serialNumber: paddedSerial });
      if (existingPlayer) {
        return res.status(400).json({ success: false, message: `Serial Number #${paddedSerial} is already taken in this event` });
      }
      req.body.serialNumber = paddedSerial;
    }

    const updatedPlayer = await Player.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate('soldTeam');
    res.json({ success: true, data: updatedPlayer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Delete player
// @route   DELETE /api/players/:id
// @access  Private (Admin only)
router.delete('/:id', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  try {
    const player = await Player.findById(req.params.id);
    if (!player) {
      return res.status(404).json({ success: false, message: 'Player not found' });
    }
    await player.deleteOne();
    res.json({ success: true, message: 'Player deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
