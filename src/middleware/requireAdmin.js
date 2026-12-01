import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { tokenFromRequest, verifyToken } from "../utils/auth.js";

/**
 * Middleware: only signed-in staff may continue.
 *
 * Usage in app.js:
 *   app.use("/api/admin", requireAdmin, adminRoutes);
 * Every /api/admin/... request passes through here first.
 * Afterwards the signed-in user is available as `req.user`.
 */
export const requireAdmin = async (req, res, next) => {
  // 1. Is the token real and not expired?
  const userId = verifyToken(tokenFromRequest(req));
  if (!userId) throw new ApiError(401, "Not signed in.");

  // 2. Does the account still exist? (A deleted user loses access immediately.)
  const user = await User.findById(userId).lean();
  if (!user) throw new ApiError(401, "Not signed in.");

  req.user = user;
  next(); // all good: go on to the route
};
