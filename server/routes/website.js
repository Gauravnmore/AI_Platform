const express = require('express');
const router = express.Router();
const { generateWebsite } = require('../controllers/websiteController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateWebsite);

module.exports = router;