require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');

const app  = express();
const PORT = process.env.PORT || 5000;

// ─────────────────────────────────────────
// Connect to MongoDB
// ─────────────────────────────────────────
connectDB();

// ─────────────────────────────────────────
// Core Middleware
// ─────────────────────────────────────────
app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────
// Rate Limiting
// Prevent abuse on general and AI routes
// ─────────────────────────────────────────
const generalLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      100,
  message:  { success: false, message: 'Too many requests. Please try again later.' },
});

const aiLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max:      10,
  message:  { success: false, message: 'Too many AI requests. Please wait a moment.' },
});

app.use('/api/',         generalLimit);
app.use('/api/website/', aiLimit);
app.use('/api/chatbot/', aiLimit);
app.use('/api/logo/',    aiLimit);

// ─────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/website', require('./routes/website'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/logo',    require('./routes/logo'));    // Logo generator route

// ─────────────────────────────────────────
// Health Check Route
// ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '🚀 SmartGenesis AI Platform API is running!',
    time:    new Date().toISOString(),
  });
});

// ─────────────────────────────────────────
// 404 Handler — Unknown routes
// ─────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// ─────────────────────────────────────────
// Global Error Handler
// ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err.message);
  res.status(500).json({ success: false, message: err.message });
});

// ─────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌍 Client URL: ${process.env.CLIENT_URL}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV}\n`);
});