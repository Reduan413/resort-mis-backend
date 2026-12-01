import { ApiError } from "../utils/ApiError.js";

/** No route matched → 404 { error } */
export const notFound = (req, res) => {
  res.status(404).json({ error: `Not found: ${req.method} ${req.originalUrl}` });
};

/**
 * Turns ANY error into a JSON response: { "error": "message" }.
 *
 * Express knows this is an error handler because it has 4 parameters (err, req, res, next).
 * In Express 5, errors thrown inside async routes come here automatically,
 * so routes don't need their own try/catch.
 */
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // 1. Our own errors: throw new ApiError(404, "...")
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message });
  }

  // 2. The request body was not valid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be JSON." });
  }

  // 3. Common MongoDB / Mongoose errors
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message }); // a required field is missing / wrong
  }
  if (err.name === "CastError") {
    return res.status(404).json({ error: "Not found." }); // an id in the URL has the wrong format
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "That value already exists." }); // unique value already used
  }

  // 4. Anything else is a bug, or the database is down
  console.error(`[api] ${req.method} ${req.originalUrl}`, err);

  const databaseIsDown = /ECONNREFUSED|ServerSelection|MongoNetwork/i.test(String(err.message ?? err.name));
  if (databaseIsDown) {
    return res.status(503).json({ error: "Database unavailable. Check MONGODB_URI." });
  }
  res.status(500).json({ error: "Server error." });
};
