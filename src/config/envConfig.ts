import dotenv from "dotenv";

dotenv.config();

const list = (value: string | undefined): string[] =>
  (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

const envConfig = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  // DATABASE_URL wins when set (Neon, Render, Railway...). Otherwise the DB_* parts are used.
  databaseUrl: process.env.DATABASE_URL || "",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || "invoice_management_db",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
    ssl: process.env.DB_SSL === "true",
  },
  // Clients send one of these as "Authorization: Bearer <key>" or "x-api-key: <key>".
  apiKeys: list(process.env.API_KEYS),
  migrateOnStart: process.env.MIGRATE_ON_START !== "false",
  logToFile: process.env.LOG_TO_FILE === "true",
};

export default envConfig;
