
const mongoose = require("mongoose");
const Booking = require("../models/booking");
const Slot = require("../models/slot");

// Student sends a booking request
const createBooking = async (req, res) => {
  try {
    const { slotId, subject, message } = req.body;

    if (!slotId || !subject || !String(subject).trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide slot ID and subject",
      });
    }

    if (!mongoose.isValidObjectId(slotId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid slot ID",
      });
    }

    const slot = await Slot.findById(slotId);

    if (!slot) {
      return res.status(404).json({
        success: false,
        message: "Slot not found",
      });
    }

    if (slot.alumni.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot book your own slot",
      });
    }

    const updatedSlot = await Slot.findOneAndUpdate(
      {
        _id: slotId,
        status: "available",
      },
      {
        status: "booked",
      },
      {
        returnDocument: "after",
      }
    );

    if (!updatedSlot) {
      return res.status(400).json({
        success: false,
        message: "This slot is no longer available",
      });
    }

    let booking;

    try {
      booking = await Booking.create({
        student: req.user.id,
        alumni: slot.alumni,
        slot: slot._id,
        subject: String(subject).trim(),
        message: message ? String(message).trim() : "",
      });
    } catch (error) {
      await Slot.findOneAndUpdate(
        { _id: slotId, status: "booked" },
        { status: "available" }
      );

      throw error;
    }
    

    res.status(201).json({
      success: true,
      message: "Booking request sent successfully",
      booking,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create booking",
    });
  }
};
// Alumni views all booking requests
const getAlumniBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      alumni: req.user.id,
    })
      .populate("student", "name email department")
      .populate("slot", "date startTime endTime")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Booking requests fetched successfully",
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch booking requests",
    });
  }
};

// Alumni accepts or rejects a booking request
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { bookingId } = req.params;

    if (!mongoose.isValidObjectId(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be accepted or rejected",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      alumni: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking request not found",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This booking has already been processed",
      });
    }

    booking.status = status;
    await booking.save();
    // Make the slot available again if booking is rejected
if (status === "rejected") {
  await Slot.findByIdAndUpdate(booking.slot, {
    status: "available",
  });
}

    res.status(200).json({
      success: true,
      message: `Booking ${status} successfully`,
      booking,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update booking status",
    });
  }
};
// Student views their booking history
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      student: req.user.id,
    })
      .populate("alumni", "name email department company designation")
      .populate("slot", "date startTime endTime")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Your bookings fetched successfully",
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch your bookings",
    });
  }
};
module.exports = { createBooking,getAlumniBookings,updateBookingStatus,getMyBookings};
