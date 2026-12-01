import { DataTypes, Sequelize, Options } from "sequelize";
import envConfig from "../config/envConfig";

// Money columns are NUMERIC so amounts are stored exactly. Sequelize returns NUMERIC
// as a string by default ("600.10"), which breaks `a + b`; parse it to a number.
// Amounts are capped at 14 digits, well inside what a double holds exactly.
(DataTypes as any).postgres.DECIMAL.parse = (value: string) => parseFloat(value);

const options: Options = {
  dialect: "postgres",
  logging: false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
  dialectOptions: envConfig.db.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
};

const sequelize = envConfig.databaseUrl
  ? new Sequelize(envConfig.databaseUrl, options)
  : new Sequelize(envConfig.db.name, envConfig.db.user, envConfig.db.password, {
      ...options,
      host: envConfig.db.host,
      port: envConfig.db.port,
    });

export default sequelize;
