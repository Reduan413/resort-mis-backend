// ---------------------------------------------------------------------------
// Auth controller: staff register / login / logout.
// (How passwords and login tokens work is explained in utils/auth.js.)
// ---------------------------------------------------------------------------

import { config } from "../config/env.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { cleanPassword, cleanProfile, createUser, toUser } from "../services/userService.js";
import { AUTH_COOKIE, LOGIN_DURATION_MS, checkRegistrationCode, hashPassword, issueToken, verifyPassword } from "../utils/auth.js";
import { str } from "../utils/validate.js";

// Simple protection against guessing (passwords and the registration code):
// after 5 wrong tries from the same IP, that IP is blocked for 5 minutes.
// (Kept in memory, so it resets when the server restarts.)
const MAX_FAILURES = 5;
const LOCK_TIME_MS = 5 * 60 * 1000;
const failures = new Map(); // ip → { count, lockedUntil }

/** Stop right away if this IP is blocked at the moment. */
const checkNotLocked = (ip) => {
  const record = failures.get(ip);
  if (record && record.lockedUntil > Date.now()) {
    throw new ApiError(429, "Too many attempts. Try again in a few minutes.");
  }
};

/** Count a wrong try, lock the IP after too many, then answer with a 401 error. */
const failAttempt = async (ip, message) => {
  const count = (failures.get(ip)?.count ?? 0) + 1;
  const lockedUntil = count >= MAX_FAILURES ? Date.now() + LOCK_TIME_MS : 0;
  failures.set(ip, { count, lockedUntil });

  // Wait a little before answering, to slow down guessing
  await new Promise((resolve) => setTimeout(resolve, 600));

  throw new ApiError(401, message);
};

// Settings for the login cookie
const cookieOptions = {
  httpOnly: true, // browser JavaScript can't read it (safer)
  sameSite: "lax", // not sent with requests coming from other websites
  secure: config.isProduction, // HTTPS only in production
  path: "/",
};

/** Sign this user in: create a token, put it in a cookie and send the answer. */
const sendLogin = (res, user, status = 200) => {
  const { token, expiresAt } = issueToken(String(user._id));

  res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: LOGIN_DURATION_MS });
  res.status(status).json({ token, expiresAt, user: toUser(user) });
};

// Used when someone logs in with an email that has no account: we still check a
// password hash, so the answer takes equally long and doesn't reveal which emails exist.
const dummyHash = hashPassword("no-such-user");

// POST /api/auth/register   body: { name, email, password, code }
// Creates a new admin account. `code` is the registration code (ADMIN_PASSWORD in .env).
// Signs the new user in right away, same answer as login.
export const register = async (req, res) => {
  const ip = req.ip;
  checkNotLocked(ip);

  // 1. Check and clean the fields
  const profile = cleanProfile(req.body);
  const password = cleanPassword(req.body.password);

  // 2. Only people who know the registration code may create an admin account
  if (!checkRegistrationCode(String(req.body.code ?? ""))) {
    await failAttempt(ip, "Wrong registration code.");
  }

  // 3. Save the user (one account per email, with a hashed password) and sign them in
  const user = await createUser({ ...profile, password });

  failures.delete(ip);
  sendLogin(res, user, 201);
};

// POST /api/auth/login   body: { email, password }
// Sets the login cookie (for the admin panel) and also returns { token } (for other apps).
export const login = async (req, res) => {
  // 1. Is this IP blocked right now?
  const ip = req.ip;
  checkNotLocked(ip);

  // 2. Find the user and check the password
  const email = str(req.body.email, 120).toLowerCase();
  const password = String(req.body.password ?? "").slice(0, 200);

  const user = email ? await User.findOne({ email }) : null;
  const passwordOk = await verifyPassword(password, user ? user.passwordHash : await dummyHash);

  if (!user || !passwordOk) {
    // Same message for "no such email" and "wrong password", so nobody can test which emails exist
    await failAttempt(ip, "Wrong email or password.");
  }

  // 3. Correct: forget old failures, create a token and put it in a cookie
  failures.delete(ip);
  sendLogin(res, user);
};

// POST /api/auth/logout
// Signs out by deleting the login cookie.
export const logout = (req, res) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
  res.json({ ok: true });
};

// GET /api/auth/me   (requireAdmin runs first, see routes/authRoutes.js)
//   signed in     → 200 { admin: true, user: { id, name, email } }
//   not signed in → 401 { error: "Not signed in." }
export const me = (req, res) => {
  res.json({ admin: true, user: toUser(req.user) });
};
