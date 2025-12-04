// models/Booking.js
// Mongoose schema & model for restaurant bookings

const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  // Name of the customer making the reservation
  customerName: {
    type: String,
    required: true,
    trim: true,
  },

  // Total number of guests for the booking
  numberOfGuests: {
    type: Number,
    required: true,
    min: 1,
  },

  // Date of the booking (YYYY-MM-DD or ISO string)
  bookingDate: {
    type: Date,
    required: true,
  },

  // Time of the booking (e.g., '19:30' or '7:30 PM')
  bookingTime: {
    type: String,
    required: true,
    trim: true,
  },

  // Cuisine preference: Italian, Chinese, Indian, etc.
  cuisinePreference: {
    type: String,
    required: true,
    trim: true,
  },

  // Any extra notes: birthday, anniversary, allergies, etc.
  specialRequests: {
    type: String,
    default: '',
    trim: true,
  },

  // Raw weather data fetched from a weather API for the booking date/location
  // Stored as a generic object to stay flexible with API structure
  weatherInfo: {
    type: Object,
    required: true,
  },

  // Seating preference suggested/confirmed based on weather:
  // Must be either 'indoor' or 'outdoor'
  seatingPreference: {
    type: String,
    enum: ['indoor', 'outdoor'],
    required: true,
  },

  // Booking status: default 'confirmed' as per your requirement
  status: {
    type: String,
    default: 'confirmed',
    trim: true,
  },

  // Timestamp when booking was created
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create and export the Booking model
const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
