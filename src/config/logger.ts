import winston from "winston";
import path from "path";
import envConfig from "./envConfig";

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    return stack
      ? `[${timestamp}] ${level.toUpperCase()}: ${message}\n${stack}`
      : `[${timestamp}] ${level.toUpperCase()}: ${message}`;
  })
);

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: winston.format.combine(winston.format.colorize(), logFormat),
  }),
];

// Containers and most hosts collect stdout, so files are opt-in.
if (envConfig.logToFile) {
  transports.push(
    new winston.transports.File({ filename: path.join("logs", "error.log"), level: "error" }),
    new winston.transports.File({ filename: path.join("logs", "combined.log") })
  );
}

const logger = winston.createLogger({
  level: envConfig.nodeEnv === "development" ? "debug" : "info",
  silent: envConfig.nodeEnv === "test",
  format: logFormat,
  transports,
});

export default logger;
