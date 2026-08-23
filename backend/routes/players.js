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


// --- PPTX UPLOAD & PARSE LOGIC ---
const AdmZip = require('adm-zip');

// PPTX Upload configuration
const pptxStorage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(null, `import-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const uploadPptx = multer({
  storage: pptxStorage,
  fileFilter(req, file, cb) {
    if (path.extname(file.originalname).toLowerCase() === '.pptx') {
      cb(null, true);
    } else {
      cb(new Error('PPTX files only!'));
    }
  },
});

// Helper: Try to extract images from a PPTX file using adm-zip
const extractPptxImages = (pptxPath) => {
  const imageUrls = [];
  try {
    const zip = new AdmZip(pptxPath);
    const zipEntries = zip.getEntries();
    zipEntries.forEach((entry) => {
      // PPTX media files are usually under ppt/media/
      if (entry.entryName.startsWith('ppt/media/') && /\.(png|jpg|jpeg|gif|webp)$/i.test(entry.entryName)) {
        const buffer = entry.getData();
        const ext = path.extname(entry.entryName);
        const fileName = `extracted-${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
        const targetPath = path.join(uploadDir, fileName);
        fs.writeFileSync(targetPath, buffer);
        imageUrls.push(`/uploads/${fileName}`);
      }
    });
  } catch (err) {
    console.error('Error extracting images from PPTX:', err);
  }
  return imageUrls;
};

// Helper: Parse text structures from slide XML files inside PPTX
const parsePptxText = (pptxPath) => {
  const slidesText = [];
  try {
    const zip = new AdmZip(pptxPath);
    const zipEntries = zip.getEntries();
    
    // Sort slides: slide1.xml, slide2.xml ...
    const slideEntries = zipEntries.filter(entry => entry.entryName.startsWith('ppt/slides/slide') && entry.entryName.endsWith('.xml'));
    slideEntries.sort((a, b) => {
      const aNum = parseInt(a.entryName.replace(/[^\d]/g, ''), 10);
      const bNum = parseInt(b.entryName.replace(/[^\d]/g, ''), 10);
      return aNum - bNum;
    });

    slideEntries.forEach((entry) => {
      const xmlText = entry.getData().toString('utf8');
      // Strip XML tags and clean up string whitespace
      const cleanText = xmlText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      slidesText.push(cleanText);
    });
  } catch (err) {
    console.error('Error parsing text from PPTX:', err);
  }
  return slidesText;
};

// @desc    Upload PPTX presentation & extract player metrics
// @route   POST /api/players/import-pptx
// @access  Private (Admin & Operator)
router.post('/import-pptx', verifyToken, uploadPptx.single('pptx'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PPTX file uploaded' });
    }

    const pptxPath = req.file.path;
    const slidesText = parsePptxText(pptxPath);
    const extractedImages = extractPptxImages(pptxPath);

    const playersList = [];

    // Map slides to player records
    slidesText.forEach((text, index) => {
      // Skip title slides that do not contain a name or serial number pattern
      const numberMatches = text.match(/(?:No\.?|Serial|Serial No\.?|Serial Number|#)\s*(\d+)/i) || text.match(/\b(\d+)\b/);
      const nameMatch = text.match(/(?:Name|Player Name)\s*:\s*([A-Za-z\s]+)/i) || text.match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\b/);
      const villageMatch = text.match(/(?:Village|From|Address|Residence)\s*:\s*([A-Za-z\s]+)/i) || text.match(/(?:Village|From)\s+([A-Za-z]+)/i);
      const roleMatch = text.match(/(?:Role|Position)\s*:\s*([A-Za-z\s]+)/i) || text.match(/\b(Setter|Libero|Opposite|Attacker|Blocker|Hitter)\b/i);
      const phoneMatch = text.match(/(?:Phone|Mobile|Contact)\s*:\s*(\d{10})/i) || text.match(/\b(\d{10})\b/);

      // Guess rating metrics if found
      const attackMatch = text.match(/Attack\s*:\s*(\d+)/i) || text.match(/Attack\s*(\d+)/i);
      const defenseMatch = text.match(/Defense\s*:\s*(\d+)/i) || text.match(/Defense\s*(\d+)/i);

      if (numberMatches || nameMatch) {
        const serial = numberMatches ? numberMatches[1] : (index + 1).toString();
        const name = nameMatch ? nameMatch[1].trim() : `Player ${serial}`;
        const village = villageMatch ? villageMatch[1].trim() : 'Unknown';
        
        let position = 'Outside Hitter';
        if (roleMatch) {
          const parsedRole = roleMatch[1].trim().toLowerCase();
          if (parsedRole.includes('set')) position = 'Setter';
          else if (parsedRole.includes('lib')) position = 'Libero';
          else if (parsedRole.includes('opp')) position = 'Opposite';
          else if (parsedRole.includes('block')) position = 'Middle Blocker';
        }

        // Associate one image per player card slide if available
        const photo = extractedImages[playersList.length] || '';

        playersList.push({
          serialNumber: serial.padStart(3, '0'),
          name,
          age: 21,
          gender: 'Male',
          height: `6'0"`,
          weight: '75 kg',
          jerseyNumber: Math.floor(Math.random() * 99) + 1,
          position,
          college: village,
          district: village,
          state: 'Karnataka',
          experience: '2 Years',
          previousTeam: 'Local Club',
          achievements: 'State Level Participant',
          matchesPlayed: 12,
          attackRating: attackMatch ? parseInt(attackMatch[1], 10) : 75,
          defenseRating: defenseMatch ? parseInt(defenseMatch[1], 10) : 72,
          blockingRating: 70,
          servingRating: 70,
          overallRating: 72,
          basePrice: 1000,
          phone: phoneMatch ? phoneMatch[1] : '',
          photo,
          status: 'AVAILABLE'
        });
      }
    });

    // Cleanup pptx file
    try { fs.unlinkSync(pptxPath); } catch (e) {}

    res.json({ success: true, count: playersList.length, data: playersList });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Bulk save corrected players to database
// @route   POST /api/players/bulk
// @access  Private (Admin only)
router.post('/bulk', verifyToken, verifyRole('ADMIN'), async (req, res) => {
  const { eventId, players } = req.body;
  if (!eventId || !players || !Array.isArray(players)) {
    return res.status(400).json({ success: false, message: 'eventId and array of players are required' });
  }

  try {
    const formatted = players.map(p => {
      const overall = Math.round((Number(p.attackRating || 70) + Number(p.defenseRating || 70) + Number(p.blockingRating || 70) + Number(p.servingRating || 70)) / 4);
      return {
        ...p,
        eventId,
        overallRating: overall,
        serialNumber: padSerialNumber(p.serialNumber)
      };
    });

    const result = await Player.insertMany(formatted);
    res.json({ success: true, count: result.length, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

