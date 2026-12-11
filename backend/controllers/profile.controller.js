const mongoose = require("mongoose");
const User = require("../models/user");
const Booking = require("../models/booking");
const Slot = require("../models/slot");
const { getTodayUtcMidnight, isSlotUpcoming } = require("../utils/slotTime");

// Get logged-in user's profile
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};

// Update logged-in user's supported profile fields
const updateMyProfile = async (req, res) => {
  try {
    const { name, department, company, designation } = req.body;

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty",
      });
    }

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (department !== undefined) updates.department = String(department).trim();
    if (company !== undefined) updates.company = String(company).trim();
    if (designation !== undefined) updates.designation = String(designation).trim();

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
};

// Browse alumni directory with optional search/filter query parameters
const getAlumniDirectory = async (req, res) => {
  try {
    const { search = "", department = "", company = "" } = req.query;

    const filter = { role: "alumni" };
    if (department.trim()) {
      filter.department = new RegExp(`^${department.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (company.trim()) {
      filter.company = new RegExp(`^${company.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
    if (search.trim()) {
      const safeSearch = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: safeSearch },
        { department: safeSearch },
        { company: safeSearch },
        { designation: safeSearch },
      ];
    }

    const alumniList = await User.find(filter)
      .select("name department company designation createdAt")
      .sort({ name: 1 })
      .lean();

    const now = new Date();
    const todayUtc = getTodayUtcMidnight(now);

    const upcomingAvailableSlots = await Slot.find({
      status: "available",
      date: { $gte: todayUtc },
    })
      .select("alumni date startTime")
      .lean();

    const countMap = new Map();
    for (const slot of upcomingAvailableSlots) {
      if (isSlotUpcoming(slot, now)) {
        const key = slot.alumni.toString();
        countMap.set(key, (countMap.get(key) || 0) + 1);
      }
    }

    const alumni = alumniList.map((person) => ({
      ...person,
      availableSlotsCount: countMap.get(person._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      message: "Alumni directory fetched successfully",
      count: alumni.length,
      alumni,
    });
  } catch (error) {
    console.error("Get Alumni Directory Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch alumni directory",
    });
  }
};

// View single alumni profile along with their available mentorship slots
const getAlumniById = async (req, res) => {
  try {
    const { alumniId } = req.params;

    if (!mongoose.isValidObjectId(alumniId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alumni ID",
      });
    }

    const alumni = await User.findOne({
      _id: alumniId,
      role: "alumni",
    })
      .select("name department company designation createdAt")
      .lean();

    if (!alumni) {
      return res.status(404).json({
        success: false,
        message: "Alumni mentor not found",
      });
    }

    const now = new Date();
    const todayUtc = getTodayUtcMidnight(now);

    const candidateSlots = await Slot.find({
      alumni: alumniId,
      status: "available",
      date: { $gte: todayUtc },
    })
      .sort({ date: 1, startTime: 1 })
      .lean();

    const availableSlots = candidateSlots.filter((slot) =>
      isSlotUpcoming(slot, now)
    );

    res.status(200).json({
      success: true,
      message: "Alumni profile fetched successfully",
      alumni,
      availableSlots,
    });
  } catch (error) {
    console.error("Get Alumni By Id Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch alumni details",
    });
  }
};

// Student Dashboard
const getStudentDashboard = async (req, res) => {
  try {
    const bookings = await Booking.find({
      student: req.user.id,
    })
      .populate("alumni", "name company designation department")
      .populate("slot", "date startTime endTime")
      .sort({ createdAt: -1 });

    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(
      (booking) => booking.status === "pending"
    ).length;
    const acceptedBookings = bookings.filter(
      (booking) => booking.status === "accepted"
    ).length;
    const rejectedBookings = bookings.filter(
      (booking) => booking.status === "rejected"
    ).length;

    res.status(200).json({
      success: true,
      message: "Student dashboard fetched successfully",
      stats: {
        totalBookings,
        pendingBookings,
        acceptedBookings,
        rejectedBookings,
      },
      bookings,
    });
  } catch (error) {
    console.error("Student Dashboard Error:", error);
    res.status(500).json({
      success: false,
      message: "Unable to fetch student dashboard",
    });
  }
};
// Alumni Dashboard
const getAlumniDashboard = async (req, res) => {
  try {

    const totalSlots = await Slot.countDocuments({
      alumni: req.user.id,
    });

    const availableSlots = await Slot.countDocuments({
      alumni: req.user.id,
      status: "available",
    });

    const bookedSlots = await Slot.countDocuments({
      alumni: req.user.id,
      status: "booked",
    });

    const totalBookings = await Booking.countDocuments({
      alumni: req.user.id,
    });

    const pendingBookings = await Booking.countDocuments({
      alumni: req.user.id,
      status: "pending",
    });

    const acceptedBookings = await Booking.countDocuments({
      alumni: req.user.id,
      status: "accepted",
    });

    const rejectedBookings = await Booking.countDocuments({
      alumni: req.user.id,
      status: "rejected",
    });

    res.status(200).json({
      success: true,
      message: "Alumni dashboard fetched successfully",
      stats: {
        totalSlots,
        availableSlots,
        bookedSlots,
        totalBookings,
        pendingBookings,
        acceptedBookings,
        rejectedBookings,
      },
    });
  } catch (error) {
    console.error("Alumni Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch alumni dashboard",
    });
  }
};
module.exports = {
  getMyProfile,
  updateMyProfile,
  getAlumniDirectory,
  getAlumniById,
  getStudentDashboard,
  getAlumniDashboard,
};