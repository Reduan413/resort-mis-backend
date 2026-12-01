// Admin experience routes. Mounted in app.js at "/api/admin/experiences" (login required).

import { Router } from "express";
import { createExperience, deleteExperience, listExperiences, updateExperience } from "../controllers/experienceController.js";

const router = Router();

router.get("/", listExperiences); //          GET    /api/admin/experiences
router.post("/", createExperience); //        POST   /api/admin/experiences
router.put("/:id", updateExperience); //      PUT    /api/admin/experiences/:id
router.delete("/:id", deleteExperience); //   DELETE /api/admin/experiences/:id

export default router;
