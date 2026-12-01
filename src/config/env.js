// ---------------------------------------------------------------------------
// All settings from backend/.env in ONE place.
// Other files import `config` instead of reading process.env themselves.
// ---------------------------------------------------------------------------

export const config = {
  port: Number(process.env.PORT) || 4000,
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  mongoUri: process.env.MONGODB_URI,
  adminPassword: process.env.ADMIN_PASSWORD,
  sessionSecret: process.env.SESSION_SECRET,
  isProduction: process.env.NODE_ENV === "production",
};

/**
 * Called once when the server starts.
 * Stops with a clear message if a required setting is missing, instead of failing later.
 */
export const checkEnv = () => {
  const problems = [];

  if (!config.mongoUri) problems.push("MONGODB_URI is missing (your MongoDB connection string)");
  if (!config.adminPassword) problems.push("ADMIN_PASSWORD is missing (the code needed to register an admin account)");
  if (!config.sessionSecret || config.sessionSecret.length < 32) {
    problems.push("SESSION_SECRET is missing or shorter than 32 characters");
  }

  if (problems.length > 0) {
    throw new Error(`Please fix backend/.env (see .env.example):\n  - ${problems.join("\n  - ")}`);
  }
};
