// routes/bookingRoutes.js
// Routes for Booking-related API endpoints

const express = require('express');
const router = express.Router();

const {
  createBooking,
  getBookings,
  getBookingById,
  deleteBooking,
} = require('../controllers/bookingController');

// POST /api/bookings → Create a new booking
router.post('/', createBooking);

// GET /api/bookings → Fetch all bookings
router.get('/', getBookings);

// GET /api/bookings/:id → Fetch a single booking by ID
router.get('/:id', getBookingById);

// DELETE /api/bookings/:id → Delete a booking
router.delete('/:id', deleteBooking);

module.exports = router;
