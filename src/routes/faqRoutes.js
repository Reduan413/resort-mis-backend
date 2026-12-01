// Admin FAQ routes. Mounted in app.js at "/api/admin/faqs" (login required).

import { Router } from "express";
import { createFaq, deleteFaq, listFaqs, updateFaq } from "../controllers/faqController.js";

const router = Router();

router.get("/", listFaqs); //          GET    /api/admin/faqs
router.post("/", createFaq); //        POST   /api/admin/faqs
router.put("/:id", updateFaq); //      PUT    /api/admin/faqs/:id
router.delete("/:id", deleteFaq); //   DELETE /api/admin/faqs/:id

export default router;
