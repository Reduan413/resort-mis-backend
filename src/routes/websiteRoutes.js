// Website routes (no login needed). Mounted in app.js at "/api".
// Each line: HTTP method + path → the controller function that handles it.

import { Router } from "express";
import { createGuestBooking, getAvailability, getContent, lookupBooking } from "../controllers/websiteController.js";

const router = Router();

router.get("/content", getContent); //                 GET  /api/content
router.get("/availability", getAvailability); //       GET  /api/availability?checkIn=&checkOut=
router.post("/bookings", createGuestBooking); //       POST /api/bookings
router.post("/bookings/lookup", lookupBooking); //     POST /api/bookings/lookup

export default router;
