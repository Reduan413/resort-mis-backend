// ---------------------------------------------------------------------------
// Everything that must be done ONCE before the API can answer a request:
//   1. check the settings in .env
//   2. connect to MongoDB
//   3. add the starter content if the database is empty
//
// On your computer, server.js calls this before it starts listening.
// On Vercel there is no "server start": the app is loaded when the first request
// arrives, so app.js calls this for each request. The work is only done the first
// time; after that the same finished promise is returned straight away.
// ---------------------------------------------------------------------------

import { seedDatabase } from "../data/seed.js";
import { connectDB } from "./db.js";
import { checkEnv } from "./env.js";

let ready; // the promise of the one startup run (undefined = not started yet)

export const prepare = () => {
  ready ??= (async () => {
    checkEnv();
    await connectDB();
    await seedDatabase();
  })().catch((error) => {
    ready = undefined; // failed: try again on the next request
    throw error;
  });

  return ready;
};
