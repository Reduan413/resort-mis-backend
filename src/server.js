// ---------------------------------------------------------------------------
// START HERE.  `npm run dev` runs this file.
//
// 1. check the settings in .env
// 2. connect to MongoDB
// 3. add the starter content if the database is empty
// 4. start listening for requests
// ---------------------------------------------------------------------------

import app from "./app.js";
import { connectDB } from "./config/db.js";
import { checkEnv, config } from "./config/env.js";
import { seedDatabase } from "./data/seed.js";

const start = async () => {
  try {
    checkEnv();
    await connectDB();
    await seedDatabase();

    app.listen(config.port, () => {
      console.log(`🚀 API running at http://localhost:${config.port}/api`);
      console.log(`   Try it: http://localhost:${config.port}/api/health`);
    });
  } catch (error) {
    console.error("❌ Could not start the server:\n" + error.message);
    process.exit(1);
  }
};

start();
