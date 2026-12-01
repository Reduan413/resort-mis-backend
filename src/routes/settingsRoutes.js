// Admin settings routes. Mounted in app.js at "/api/admin/settings" (login required).

import { Router } from "express";
import { getSettings, updateSettings } from "../controllers/settingsController.js";

const router = Router();

router.get("/", getSettings); //     GET /api/admin/settings
router.put("/", updateSettings); //  PUT /api/admin/settings

export default router;
