import { app } from "./app.js";
import { config } from "./config.js";

if (config.nodeEnv === "production" && !config.databaseUrl && !config.databaseUrlDirect) {
  console.error("DATABASE_URL or DATABASE_URL_DIRECT must be configured in production");
  process.exit(1);
}

app.listen(config.port, () => {
  console.log(`API listening on http://localhost:${config.port}`);
});
