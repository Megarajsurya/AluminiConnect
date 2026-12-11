const mongoose = require("mongoose");
const Slot = require("../models/slot");
const {
  parseTimeToMinutes,
  formatTimeHHMM,
  normalizeSlotDate,
  getTodayUtcMidnight,
  isSlotUpcoming,
} = require("../utils/slotTime");

// Alumni creates an available slot
const createSlot = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: "Please provide date, start time and end time",
      });
    }

    const normalizedDate = normalizeSlotDate(date);
    if (!normalizedDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date",
      });
    }

    const startMinutes = parseTimeToMinutes(startTime);
    const endMinutes = parseTimeToMinutes(endTime);

    if (startMinutes === null || endMinutes === null) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid start and end times in HH:MM format",
      });
    }

    if (startMinutes >= endMinutes) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time",
      });
    }

    const formattedStartTime = formatTimeHHMM(startMinutes);
    const formattedEndTime = formatTimeHHMM(endMinutes);

    if (
      !isSlotUpcoming({
        date: normalizedDate,
        startTime: formattedStartTime,
      })
    ) {
      return res.status(400).json({
        success: false,
        message: "Cannot create a mentorship slot in the past",
      });
    }

    const existingSlot = await Slot.findOne({
      alumni: req.user.id,
      date: normalizedDate,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: "You already have a slot scheduled for this date and time",
      });
    }

    const newSlot = await Slot.create({
      alumni: req.user.id,
      date: normalizedDate,
      startTime: formattedStartTime,
      endTime: formattedEndTime,
    });

    res.status(201).json({
      success: true,
      message: "Slot created successfully",
      slot: newSlot,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create slot",
    });
  }
};

// Students can view all future available slots
const getAvailableSlots = async (req, res) => {
  try {
    const now = new Date();
    const todayUtc = getTodayUtcMidnight(now);

    const candidateSlots = await Slot.find({
      status: "available",
      date: { $gte: todayUtc },
    })
      .populate("alumni", "name department company designation")
      .sort({ date: 1, startTime: 1 });

    const slots = candidateSlots.filter((slot) => isSlotUpcoming(slot, now));

    res.status(200).json({
      success: true,
      message: "Available slots fetched successfully",
      count: slots.length,
      slots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch available slots",
    });
  }
};

// Alumni views their own slots
const getMySlots = async (req, res) => {
  try {
    const slots = await Slot.find({
      alumni: req.user.id,
    }).sort({ date: 1, startTime: 1 });

    res.status(200).json({
      success: true,
      message: "Your slots fetched successfully",
      count: slots.length,
      slots,
    });
  } catch (error) {
    console.error("Get My Slots Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch your slots",
    });
  }
};

const deleteSlot = async (req, res) => {
  try {
    const { slotId } = req.params;
    console.log("DELETE SLOT ID RECEIVED:", slotId);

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

    if (slot.alumni.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own slots",
      });
    }

    if (slot.status !== "available") {
      return res.status(409).json({
        success: false,
        message: "Booked slots cannot be deleted",
      });
    }

    const deletedSlot = await Slot.findOneAndDelete({
      _id: slotId,
      alumni: req.user.id,
      status: "available",
    });

    if (!deletedSlot) {
      const currentSlot = await Slot.findById(slotId);

      if (!currentSlot) {
        return res.status(404).json({
          success: false,
          message: "Slot not found",
        });
      }

      if (currentSlot.alumni.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You can only delete your own slots",
        });
      }

      return res.status(409).json({
        success: false,
        message: "This slot is no longer available for deletion",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Slot deleted successfully",
    });
  } catch (error) {
    console.error("Delete Slot Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete slot",
    });
  }
};

module.exports = { createSlot, getAvailableSlots, getMySlots, deleteSlot };
