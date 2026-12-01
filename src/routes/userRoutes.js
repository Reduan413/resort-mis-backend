// Admin user routes. Mounted in app.js at "/api/admin/users" (login required).

import { Router } from "express";
import { createUserByAdmin, deleteUser, listUsers, updateUser } from "../controllers/userController.js";

const router = Router();

router.get("/", listUsers); //            GET    /api/admin/users
router.post("/", createUserByAdmin); //   POST   /api/admin/users
router.put("/:id", updateUser); //        PUT    /api/admin/users/:id
router.delete("/:id", deleteUser); //     DELETE /api/admin/users/:id

export default router;
