const express = require("express");
const router = express.Router();

const {
  createSlot,
  getAvailableSlots,
  getMySlots,
  deleteSlot,
} = require("../controllers/slot.controller");
const { protect, authorizeRoles } = require("../middleware/auth.middleware");

// Students can view available slots
router.get("/", protect, authorizeRoles("student"), getAvailableSlots);

// Alumni-only: Create a mentorship slot
router.post(
  "/",
  protect,
  authorizeRoles("alumni"),
  createSlot
);
// Alumni views their own slots
router.get(
  "/my-slots",
  protect,
  authorizeRoles("alumni"),
  getMySlots
);

// Alumni can delete only their own available slots
router.delete(
  "/:slotId",
  protect,
  authorizeRoles("alumni"),
  deleteSlot
);

module.exports = router;