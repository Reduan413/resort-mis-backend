/**
 * Prints one line per request in the terminal, e.g.
 *   GET /api/content → 200 (12 ms)
 *   POST /api/auth/login → 401 (605 ms)
 * Very handy to see what the website is asking for.
 */
export const logger = (req, res, next) => {
  const start = Date.now();

  // "finish" fires after the response has been sent
  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms} ms)`);
  });

  next();
};
