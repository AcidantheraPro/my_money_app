import { z } from "zod";

export const billTypeEnum = z.enum(["INCOME", "EXPENSE"]);

const amountSchema = z.number().positive().max(100000000);
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be in YYYY-MM-DD format");

export const createBillSchema = z.object({
  amount: amountSchema,
  type: billTypeEnum,
  category: z.string().trim().min(1).max(30),
  note: z.string().max(200).optional(),
  date: dateSchema,
});

export const updateBillSchema =
  createBillSchema
    .partial()
    .refine((value) => Object.keys(value).length > 0, {
      message: "at least one field is required",
    });

export const billIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const listBillsQuerySchema = z
  .object({
    year: z.coerce.number().int().min(1970).max(3000).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
    type: billTypeEnum.optional(),
    category: z.string().trim().min(1).max(30).optional(),
  })
  .refine((value) => !(value.month && !value.year), {
    message: "year is required when month is provided",
    path: ["month"],
  });

export type CreateBillInput = z.infer<typeof createBillSchema>;
export type UpdateBillInput = z.infer<typeof updateBillSchema>;
export type ListBillsQuery = z.infer<typeof listBillsQuerySchema>;
