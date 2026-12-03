import { Request, Response, NextFunction } from "express";
import { Logger } from "winston";

export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({ success: false, message: `No route for ${req.method} ${req.path}` });
};

// Catches errors thrown outside the controllers' own try/catch, such as malformed JSON.
export const errorHandler =
  (logger: Logger) =>
  (err: any, _req: Request, res: Response, _next: NextFunction): void => {
    if (err?.type === "entity.parse.failed") {
      res.status(400).json({ success: false, message: "Request body is not valid JSON" });
      return;
    }
    if (err?.type === "entity.too.large") {
      res.status(413).json({ success: false, message: "Request body is too large" });
      return;
    }
    logger.error("Unhandled error", err);
    res.status(err?.status || 500).json({ success: false, message: "Internal server error" });
  };
