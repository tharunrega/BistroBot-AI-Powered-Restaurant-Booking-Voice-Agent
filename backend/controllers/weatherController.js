// controllers/weatherController.js
// Controller for weather-related API endpoints

const { getWeatherForDate } = require('../services/weatherService');

/**
 * @desc   Get weather + seating suggestion for a given date and location
 * @route  GET /api/weather
 * @query  date=ISO_STRING, location=City or "City,CountryCode"
 * @access Public
 *
 * Example:
 *   GET /api/weather?date=2025-01-01T19:00:00.000Z&location=Hyderabad,IN
 */
exports.getWeather = async (req, res) => {
  try {
    const { date, location } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required query parameter: date',
      });
    }

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Missing required query parameter: location',
      });
    }

    const weatherData = await getWeatherForDate(date, location);

    return res.status(200).json({
      success: true,
      data: weatherData,
    });
  } catch (error) {
    console.error('Error fetching weather:', error);

    // Handle known errors with 400, others with 500
    const isClientError =
      error.message &&
      (error.message.includes('Invalid date') ||
        error.message.includes('location') ||
        error.message.includes('OPENWEATHER_API_KEY'));

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      message: isClientError
        ? error.message
        : 'Internal server error while fetching weather',
      error: error.message,
    });
  }
};
