import { Router } from "express";
import {
  createBillHandler,
  listBillsHandler,
  removeBillHandler,
  updateBillHandler,
} from "./bills.controller.js";

export const billsRouter = Router();

billsRouter.get("/", listBillsHandler);
billsRouter.post("/", createBillHandler);
billsRouter.put("/:id", updateBillHandler);
billsRouter.delete("/:id", removeBillHandler);
