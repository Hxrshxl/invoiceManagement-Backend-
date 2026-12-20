import "reflect-metadata";
import path from "path";
import express, { Application, Request, Response, NextFunction, Router } from "express";
import { Container } from "inversify";
import { Logger } from "winston";
import { Sequelize } from "sequelize";
import TYPES from "./types/inversifyTypes";
import { apiKeyAuth } from "./middleware/apiKeyAuth";
import { errorHandler, notFound } from "./middleware/errorHandlers";

interface AppOptions {
  container: Container;
  sequelize: Sequelize;
  apiKeys: string[];
}

export function createApp({ container, sequelize, apiKeys }: AppOptions): Application {
  const logger = container.get<Logger>(TYPES.Logger);
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use((req: Request, _res: Response, next: NextFunction) => {
    logger.info(`${req.method} ${req.url}`);
    next();
  });

  // Open, so hosts and uptime monitors can check it.
  app.get("/health", async (_req: Request, res: Response) => {
    try {
      await sequelize.query("SELECT 1");
      res.json({ status: "ok" });
    } catch {
      res.status(503).json({ status: "error", message: "Database unreachable" });
    }
  });

  // The landing page (web/, a Vite + React app), served at / once built.
  app.use(express.static(path.resolve(__dirname, "../web/dist")));

  app.use("/api", apiKeyAuth(apiKeys));

  const routes: [string, symbol][] = [
    ["/api/organizations", TYPES.OrganizationRoutes],
    ["/api/customers", TYPES.CustomerRoutes],
    ["/api/sows", TYPES.SowRoutes],
    ["/api/sowPaymentPlans", TYPES.SowPaymentPlanRoutes],
    ["/api/sowPaymentPlanLineItems", TYPES.SowPaymentPlanLineItemRoutes],
    ["/api/invoices", TYPES.InvoiceRoutes],
    ["/api/invoiceLineItems", TYPES.InvoiceLineItemRoutes],
    ["/api/payments", TYPES.PaymentRoutes],
  ];
  for (const [path, type] of routes) {
    app.use(path, container.get<{ getRouter(): Router }>(type).getRouter());
  }

  app.use(notFound);
  app.use(errorHandler(logger));

  return app;
}
