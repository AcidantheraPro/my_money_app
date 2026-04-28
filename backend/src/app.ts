import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { billsRouter } from "./modules/bills/bills.routes.js";
import { statsRouter } from "./modules/stats/stats.routes.js";

export const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
  }),
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/bills", billsRouter);
app.use("/api/stats", statsRouter);

app.use(errorHandler);
