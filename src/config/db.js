import mongoose from "mongoose";
import { config } from "./env.js";

/**
 * Connect to MongoDB once, when the server starts.
 * Mongoose keeps the connection open and reuses it for every request.
 */
export const connectDB = async () => {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 }); // give up after 8 seconds
  console.log(`✅ MongoDB connected (database: ${mongoose.connection.name})`);
};
