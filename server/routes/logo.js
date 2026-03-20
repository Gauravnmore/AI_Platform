const express = require('express');
const router  = express.Router();

const { generateLogo } = require('../controllers/logoController');
const { protect }      = require('../middleware/authMiddleware');

// ─────────────────────────────────────────
// Protected Routes — JWT token required
// ─────────────────────────────────────────
router.post('/generate', protect, generateLogo); // Generate AI logo

module.exports = router;