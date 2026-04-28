import { Router } from "express";
import { getCategoryHandler, getSummaryHandler, getTrendHandler } from "./stats.controller.js";

export const statsRouter = Router();

statsRouter.get("/summary", getSummaryHandler);
statsRouter.get("/trend", getTrendHandler);
statsRouter.get("/category", getCategoryHandler);
