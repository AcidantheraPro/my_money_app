import type { NextFunction, Request, Response } from "express";
import { categoryQuerySchema, summaryQuerySchema, trendQuerySchema } from "./stats.schemas.js";
import { getCategoryBreakdown, getSummary, getTrend } from "./stats.service.js";

export async function getSummaryHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = summaryQuerySchema.parse(req.query);
    const summary = await getSummary(query);
    res.status(200).json({ data: summary });
  } catch (error) {
    next(error);
  }
}

export async function getTrendHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = trendQuerySchema.parse(req.query);
    const trend = await getTrend(query);
    res.status(200).json({ data: trend });
  } catch (error) {
    next(error);
  }
}

export async function getCategoryHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = categoryQuerySchema.parse(req.query);
    const categories = await getCategoryBreakdown(query);
    res.status(200).json({ data: categories });
  } catch (error) {
    next(error);
  }
}
