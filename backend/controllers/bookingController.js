// controllers/bookingController.js
// Business logic for Booking CRUD operations

const mongoose = require('mongoose');
const Booking = require('../models/Booking');

// @desc   Create a new booking
// @route  POST /api/bookings
// @access Public
// NOTE: Frontend / voice agent should first call /api/weather to get
//       real weatherInfo + seatingRecommendation, then send those here.
exports.createBooking = async (req, res) => {
  try {
    const {
      customerName,
      numberOfGuests,
      bookingDate,
      bookingTime,
      cuisinePreference,
      specialRequests,
      weatherInfo,
      seatingPreference,
      status,
    } = req.body;

    // Basic validation: ensure required fields are present
    if (
      !customerName ||
      !numberOfGuests ||
      !bookingDate ||
      !bookingTime ||
      !cuisinePreference ||
      !weatherInfo ||
      !seatingPreference
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Missing required fields. Please provide customerName, numberOfGuests, bookingDate, bookingTime, cuisinePreference, weatherInfo, and seatingPreference.',
      });
    }

    // Create a new booking document
    const booking = await Booking.create({
      customerName,
      numberOfGuests,
      bookingDate,
      bookingTime,
      cuisinePreference,
      specialRequests,
      weatherInfo,
      seatingPreference,
      // Allow overriding status if explicitly provided; otherwise default in schema is used
      status,
    });

    return res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while creating booking',
      error: error.message,
    });
  }
};

// @desc   Get all bookings
// @route  GET /api/bookings
// @access Public
exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while fetching bookings',
      error: error.message,
    });
  }
};

// @desc   Get a single booking by ID
// @route  GET /api/bookings/:id
// @access Public
exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format',
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Error fetching booking by ID:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while fetching booking',
      error: error.message,
    });
  }
};

// @desc   Delete (cancel) a booking by ID
// @route  DELETE /api/bookings/:id
// @access Public
exports.deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking ID format',
      });
    }

    const booking = await Booking.findByIdAndDelete(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting booking:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while deleting booking',
      error: error.message,
    });
  }
};
