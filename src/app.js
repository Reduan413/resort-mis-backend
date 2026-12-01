// ---------------------------------------------------------------------------
// The Express app: middleware + routes. This file is the "map" of the whole API.
// (server.js starts it.)
//
// Every request goes through this file from top to bottom:
//   logger → cors → read JSON body → read cookies → the matching route → 404 → error handler
//
// Where to find things for a request like  PUT /api/admin/rooms/deluxe :
//   1. app.js              "/api/admin/rooms" → requireAdmin, then roomRoutes
//   2. routes/roomRoutes   PUT "/:slug"        → updateRoom
//   3. controllers/roomController.js  updateRoom() does the work and sends the answer
// ---------------------------------------------------------------------------

import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { config } from "./config/env.js";
import { prepare } from "./config/startup.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { logger } from "./middleware/logger.js";
import { requireAdmin } from "./middleware/requireAdmin.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import experienceRoutes from "./routes/experienceRoutes.js";
import faqRoutes from "./routes/faqRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import websiteRoutes from "./routes/websiteRoutes.js";

const app = express();

// ===========================================================================
// 1. Middleware: runs for EVERY request, before the routes
// ===========================================================================

// The Next.js website forwards /api/* requests to us. Trust its "x-forwarded-for" header,
// so `req.ip` is the visitor's real IP (used to slow down password guessing).
// On Vercel every request comes through Vercel's own proxy, which sets that header itself.
app.set("trust proxy", process.env.VERCEL ? true : "loopback");

// Print every request in the terminal
app.use(logger);

// Allow the website to call the API straight from the browser too (with the login cookie)
app.use(cors({ origin: config.clientUrl, credentials: true }));

// Read a JSON request body into `req.body`
app.use(express.json({ limit: "100kb" }));

// In Express 5, req.body is undefined when nothing was sent. Make it {} so controllers can read it safely.
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

// Read the Cookie header into `req.cookies`
app.use(cookieParser());

// ===========================================================================
// 2. Routes
// ===========================================================================

// Quick check that the server is running
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Make sure the database is connected before any route below uses it.
// (Only does real work on the first request, see config/startup.js. Needed on Vercel.)
app.use(async (req, res, next) => {
  await prepare();
  next();
});

// Website (no login)
app.use("/api", websiteRoutes);
app.use("/api/auth", authRoutes);

// Admin panel: `requireAdmin` runs first and stops anyone who isn't signed in
app.use("/api/admin", requireAdmin, dashboardRoutes);
app.use("/api/admin/bookings", requireAdmin, bookingRoutes);
app.use("/api/admin/rooms", requireAdmin, roomRoutes);
app.use("/api/admin/experiences", requireAdmin, experienceRoutes);
app.use("/api/admin/faqs", requireAdmin, faqRoutes);
app.use("/api/admin/settings", requireAdmin, settingsRoutes);
app.use("/api/admin/users", requireAdmin, userRoutes);

// ===========================================================================
// 3. Nothing matched → 404. Any error → JSON { error }. (These two must stay last.)
// ===========================================================================

app.use(notFound);
app.use(errorHandler);

export default app;
