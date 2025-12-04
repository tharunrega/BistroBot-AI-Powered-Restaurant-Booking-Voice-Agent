// server.js
// Entry point for the Restaurant Voice AI Agent backend

require('dotenv').config(); // Load environment variables from .env

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const bookingRoutes = require('./routes/bookingRoutes');
const weatherRoutes = require('./routes/weatherRoutes');

const app = express();

// Middleware
app.use(cors()); // Enable CORS for all origins (configure allowed origins in production)
app.use(express.json()); // Parse incoming JSON payloads

// Health check / root route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Restaurant Voice AI Agent Backend is running',
  });
});

// Booking API routes
app.use('/api/bookings', bookingRoutes);

// Weather API routes (for real weather integration)
app.use('/api/weather', weatherRoutes);

// LiveKit token endpoint
app.post('/api/livekit-token', async (req, res) => {
  try {
    const { roomName, participantName } = req.body;

    if (!roomName || !participantName) {
      return res.status(400).json({ error: 'Missing roomName or participantName' });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      return res.status(500).json({ error: 'LiveKit API key or secret not set in .env' });
    }

    // Create token with identity
    const at = new AccessToken(apiKey, apiSecret, {
      identity: participantName,
      ttl: '1h',
    });

    // Add required participant grants
    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();

    res.json({ token });
  } catch (err) {
    console.error('LiveKit Token Error:', err);
    res.status(500).json({ error: err.message });
  }
});


// Get configuration from environment variables
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/restaurant-voice-ai';

// Connect to MongoDB and start the server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1); // Exit process if DB connection fails
  });
