const express = require('express');
const router = express.Router();
const { chat, discoverCompanies } = require('../controllers/chatbotController');
const { protect } = require('../middleware/authMiddleware');

router.post('/chat',     protect, chat);
router.post('/discover', protect, discoverCompanies);

module.exports = router;