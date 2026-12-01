// Admin dashboard routes. Mounted in app.js at "/api/admin" (login required).

import { Router } from "express";
import { getCalendar, getDashboard } from "../controllers/dashboardController.js";

const router = Router();

router.get("/dashboard", getDashboard); // GET /api/admin/dashboard
router.get("/calendar", getCalendar); //   GET /api/admin/calendar?start=&days=

export default router;
