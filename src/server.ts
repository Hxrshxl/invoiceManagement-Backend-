import "reflect-metadata";
import logger from "./config/logger";
import envConfig from "./config/envConfig";
import sequelize from "./postgresDB/pgConfig";
import "./models/index";
import { buildContainer } from "./container";
import { createApp } from "./app";
import { runMigrations } from "./postgresDB/migrate";

const start = async (): Promise<void> => {
  if (envConfig.apiKeys.length === 0) {
    logger.error("API_KEYS is not set. Add at least one key to .env (see .env.example).");
    process.exit(1);
  }

  try {
    await sequelize.authenticate();
    logger.info("Database connection established");

    if (envConfig.migrateOnStart) {
      const applied = await runMigrations(sequelize, logger);
      logger.info(applied.length ? `Applied ${applied.length} migration(s)` : "Database schema is up to date");
    }

    const app = createApp({ container: buildContainer(), sequelize, apiKeys: envConfig.apiKeys });
    const server = app.listen(envConfig.port, () => {
      logger.info(`Server running on port ${envConfig.port}`);
    });

    const shutdown = (signal: string) => {
      logger.info(`${signal} received, shutting down`);
      server.close(async () => {
        await sequelize.close();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error("Failed to start server", error);
    process.exit(1);
  }
};

start();
