import { createHash, timingSafeEqual } from "crypto";
import { Request, Response, NextFunction, RequestHandler } from "express";

const digest = (value: string): Buffer => createHash("sha256").update(value).digest();

const keyFromRequest = (req: Request): string | null => {
  const header = req.header("authorization");
  if (header?.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  return req.header("x-api-key")?.trim() || null;
};

// Every /api request needs one of the configured keys. Keys are compared as SHA-256
// digests with timingSafeEqual, so response time doesn't leak how much of a key matched.
export function apiKeyAuth(keys: string[]): RequestHandler {
  const allowed = keys.map(digest);

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyFromRequest(req);
    if (!key) {
      res.status(401).json({ success: false, message: "Missing API key" });
      return;
    }
    const given = digest(key);
    const ok = allowed.some((k) => timingSafeEqual(k, given));
    if (!ok) {
      res.status(401).json({ success: false, message: "Invalid API key" });
      return;
    }
    next();
  };
}
