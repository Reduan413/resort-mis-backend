// ---------------------------------------------------------------------------
// START HERE.  `npm run dev` runs this file.
//
// 1. check the settings in .env        ┐
// 2. connect to MongoDB                ├ config/startup.js
// 3. add the starter content if empty  ┘
// 4. start listening for requests
//
// On Vercel this file is not needed: Vercel loads the app (app.js) itself and
// there is no port to listen on. The `export default` below keeps it working
// even if Vercel picks this file instead.
// ---------------------------------------------------------------------------

import app from "./app.js";
import { config } from "./config/env.js";
import { prepare } from "./config/startup.js";

const start = async () => {
  try {
    await prepare();

    app.listen(config.port, () => {
      console.log(`🚀 API running at http://localhost:${config.port}/api`);
      console.log(`   Try it: http://localhost:${config.port}/api/health`);
    });
  } catch (error) {
    console.error("❌ Could not start the server:\n" + error.message);
    process.exit(1);
  }
};

if (!process.env.VERCEL) start();

export default app;
