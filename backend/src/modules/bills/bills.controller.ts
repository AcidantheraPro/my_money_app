import type { NextFunction, Request, Response } from "express";
import {
  billIdParamSchema,
  createBillSchema,
  listBillsQuerySchema,
  updateBillSchema,
} from "./bills.schemas.js";
import { createBill, listBills, removeBill, updateBill } from "./bills.service.js";

export async function createBillHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = createBillSchema.parse(req.body);
    const bill = await createBill(payload);
    res.status(201).json({ data: bill });
  } catch (error) {
    next(error);
  }
}

export async function listBillsHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = listBillsQuerySchema.parse(req.query);
    const bills = await listBills(query);
    res.status(200).json({ data: bills });
  } catch (error) {
    next(error);
  }
}

export async function updateBillHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = billIdParamSchema.parse(req.params);
    const payload = updateBillSchema.parse(req.body);
    const bill = await updateBill(id, payload);
    res.status(200).json({ data: bill });
  } catch (error) {
    next(error);
  }
}

export async function removeBillHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = billIdParamSchema.parse(req.params);
    await removeBill(id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
