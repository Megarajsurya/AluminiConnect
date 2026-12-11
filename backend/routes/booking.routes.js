
const express = require("express");
const router = express.Router();

const { createBooking,getAlumniBookings, updateBookingStatus,getMyBookings} = require("../controllers/booking.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

// Student-only: Create a booking request
router.post(
  "/",
  protect,
  authorizeRoles("student"),
  createBooking
);
// Student views their booking history
router.get(
  "/my-bookings",
  protect,
  authorizeRoles("student"),
  getMyBookings
);
// Alumni views their booking requests
router.get(
  "/",
  protect,
  authorizeRoles("alumni"),
  getAlumniBookings
);
// Alumni accepts or rejects booking requests
router.patch(
  "/:bookingId",
  protect,
  authorizeRoles("alumni"),
  updateBookingStatus
);

module.exports = router;
