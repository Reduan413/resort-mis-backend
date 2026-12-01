// ---------------------------------------------------------------------------
// User controller (admin): the staff accounts that can sign in to the admin panel.
// Same 4 CRUD actions as faqController.js: list, create, update, delete.
// (requireAdmin has already run, so `req.user` is the signed-in admin.)
// ---------------------------------------------------------------------------

import { User } from "../models/User.js";
import { cleanPassword, cleanProfile, createUser, emailTakenError, toUser } from "../services/userService.js";
import { ApiError } from "../utils/ApiError.js";
import { hashPassword } from "../utils/auth.js";

// GET /api/admin/users
export const listUsers = async (req, res) => {
  const docs = await User.find().sort({ createdAt: 1 }).lean();
  res.json(docs.map(toUser));
};

// POST /api/admin/users   body: { name, email, password }
// A signed-in admin adds a colleague (no registration code needed).
export const createUserByAdmin = async (req, res) => {
  const profile = cleanProfile(req.body);
  const password = cleanPassword(req.body.password);

  const doc = await createUser({ ...profile, password });
  res.status(201).json(toUser(doc));
};

// PUT /api/admin/users/:id   body: { name, email, password? }
// Leave `password` empty to keep the current one.
export const updateUser = async (req, res) => {
  const changes = cleanProfile(req.body);
  if (req.body.password) {
    changes.passwordHash = await hashPassword(cleanPassword(req.body.password));
  }

  let doc;
  try {
    doc = await User.findByIdAndUpdate(req.params.id, changes, { returnDocument: "after", runValidators: true }).lean();
  } catch (err) {
    throw emailTakenError(err); // the new email belongs to another account
  }
  if (!doc) throw new ApiError(404, "User not found.");

  res.json(toUser(doc));
};

// DELETE /api/admin/users/:id
// The deleted user is signed out immediately (requireAdmin no longer finds the account).
export const deleteUser = async (req, res) => {
  // You can't delete the account you are signed in with, so there is always at least one admin left.
  if (String(req.user._id) === req.params.id) {
    throw new ApiError(400, "You can't delete your own account.");
  }

  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, "User not found.");

  res.json({ ok: true });
};
