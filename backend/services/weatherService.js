// services/weatherService.js
// Handles external weather API integration (e.g., OpenWeatherMap)

const axios = require('axios');

/**
 * Fetch weather forecast for a given date and location
 * and derive a seating recommendation (indoor/outdoor).
 *
 * @param {string|Date} date      - Target booking date/time (ISO string or Date)
 * @param {string}      location  - City name or "City,CountryCode" (e.g., "Hyderabad,IN")
 * @returns {Promise<Object>}     - Weather info + seating recommendation
 */
async function getWeatherForDate(date, location) {
  if (!process.env.OPENWEATHER_API_KEY) {
    throw new Error('OPENWEATHER_API_KEY is not set in environment variables');
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  const targetDate = new Date(date);

  if (Number.isNaN(targetDate.getTime())) {
    throw new Error('Invalid date provided for weather lookup');
  }

  const encodedLocation = encodeURIComponent(location);

  // Using OpenWeatherMap 5-day / 3-hour forecast API
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodedLocation}&appid=${apiKey}&units=metric`;

  const response = await axios.get(url);
  const data = response.data;

  if (!data.list || data.list.length === 0) {
    throw new Error('No forecast data available for the given location');
  }

  // Pick the forecast entry closest to the requested date/time
  let closestEntry = data.list[0];
  let smallestDiff = Math.abs(targetDate.getTime() * 0.001 - closestEntry.dt);

  for (const entry of data.list) {
    const diff = Math.abs(targetDate.getTime() * 0.001 - entry.dt);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      closestEntry = entry;
    }
  }

  const main = closestEntry.main || {};
  const weather = (closestEntry.weather && closestEntry.weather[0]) || {};
  const temp = typeof main.temp === 'number' ? main.temp : null;
  const condition = (weather.main || '').toLowerCase();

  // Simple heuristic for seating recommendation:
  // - Prefer outdoor if it's clear and warm and no rain/snow
  // - Otherwise suggest indoor
  let seatingPreference = 'indoor';
  if (
    temp !== null &&
    temp >= 18 &&
    temp <= 32 &&
    (condition.includes('clear') || condition.includes('sun'))
  ) {
    seatingPreference = 'outdoor';
  }

  // High-level summary string for the voice agent to speak
  let summary;
  if (condition.includes('rain') || condition.includes('storm')) {
    summary = `It might rain around that time with a temperature of ${temp}°C. Indoor seating is recommended.`;
  } else if (condition.includes('snow')) {
    summary = `Snowy conditions expected with a temperature of ${temp}°C. Indoor seating is recommended.`;
  } else if (seatingPreference === 'outdoor') {
    summary = `The weather looks pleasant around that time, about ${temp}°C and mostly clear. Outdoor seating would be great!`;
  } else {
    summary = `Weather seems moderate around that time with a temperature of ${temp}°C. Indoor seating might be more comfortable.`;
  }

  return {
    rawForecast: closestEntry, // full raw entry from OpenWeatherMap
    location: data.city || null,
    temperature: temp,
    condition: weather.main || null,
    description: weather.description || null,
    seatingPreference,
    summary,
  };
}

module.exports = {
  getWeatherForDate,
};
