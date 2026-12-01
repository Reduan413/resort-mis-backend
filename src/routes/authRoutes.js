// Login routes. Mounted in app.js at "/api/auth".

import { Router } from "express";
import { login, logout, me, register } from "../controllers/authController.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.post("/register", register); // POST /api/auth/register
router.post("/login", login); //       POST /api/auth/login
router.post("/logout", logout); //     POST /api/auth/logout
router.get("/me", requireAdmin, me); // GET  /api/auth/me

export default router;
