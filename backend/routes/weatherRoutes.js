// routes/weatherRoutes.js
// Routes for Weather-related API endpoints

const express = require('express');
const router = express.Router();

const { getWeather } = require('../controllers/weatherController');

// GET /api/weather → Fetch weather + seating suggestion for a given date/location
router.get('/', getWeather);
router.get('/test', (req, res) => {
    res.send("Weather route is working");
  });
  

module.exports = router;
