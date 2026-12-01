// Admin booking routes. Mounted in app.js at "/api/admin/bookings" (login required).
// ":code" is a URL parameter, e.g. /api/admin/bookings/NCR-7KQ2M → req.params.code

import { Router } from "express";
import { createStaffBooking, getBooking, listBookings, updateBooking } from "../controllers/bookingController.js";

const router = Router();

router.get("/", listBookings); //            GET   /api/admin/bookings
router.post("/", createStaffBooking); //     POST  /api/admin/bookings
router.get("/:code", getBooking); //         GET   /api/admin/bookings/:code
router.patch("/:code", updateBooking); //    PATCH /api/admin/bookings/:code

export default router;
