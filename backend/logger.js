import path from "node:path";
import { dataDir } from "./datadir.js";
import { createLogger } from "./ezlog.js";

// The database is PostgreSQL, so logs are the only state under DATA_DIR.
const LOG_DIR = path.join(dataDir(path.join(import.meta.dir, "..")), "logs");

export const logger = createLogger(LOG_DIR, "pendek");
