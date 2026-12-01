// Admin room type routes. Mounted in app.js at "/api/admin/rooms" (login required).

import { Router } from "express";
import { createRoom, deleteRoom, listRooms, updateRoom } from "../controllers/roomController.js";

const router = Router();

router.get("/", listRooms); //            GET    /api/admin/rooms
router.post("/", createRoom); //          POST   /api/admin/rooms
router.put("/:slug", updateRoom); //      PUT    /api/admin/rooms/:slug
router.delete("/:slug", deleteRoom); //   DELETE /api/admin/rooms/:slug

export default router;
