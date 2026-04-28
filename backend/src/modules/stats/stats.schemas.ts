import { z } from "zod";

const positiveYear = z.coerce.number().int().min(1970).max(3000);

export const summaryQuerySchema = z
  .object({
    year: positiveYear.optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
  })
  .refine((value) => !(value.month && !value.year), {
    message: "year is required when month is provided",
    path: ["month"],
  });

export const trendQuerySchema = z
  .object({
    mode: z.enum(["monthly", "yearly"]).default("monthly"),
    year: positiveYear.optional(),
    compareYearA: positiveYear.optional(),
    compareYearB: positiveYear.optional(),
    rangeStartMonth: z.coerce.number().int().min(1).max(12).optional(),
    rangeEndMonth: z.coerce.number().int().min(1).max(12).optional(),
  })
  .refine((value) => !(value.mode === "monthly" && !value.year && !(value.compareYearA && value.compareYearB)), {
    message: "year is required for monthly mode unless compareYearA and compareYearB are provided",
    path: ["year"],
  })
  .refine(
    (value) =>
      !(
        value.mode === "monthly" &&
        ((value.compareYearA && !value.compareYearB) || (!value.compareYearA && value.compareYearB))
      ),
    {
      message: "compareYearA and compareYearB must be provided together",
      path: ["compareYearA"],
    },
  )
  .refine((value) => !(value.mode === "yearly" && (value.compareYearA || value.compareYearB)), {
    message: "compareYearA and compareYearB are only valid in monthly mode",
    path: ["compareYearA"],
  })
  .refine((value) => !(value.rangeStartMonth && value.rangeEndMonth && value.rangeStartMonth > value.rangeEndMonth), {
    message: "rangeStartMonth must be <= rangeEndMonth",
    path: ["rangeStartMonth"],
  })
  .refine((value) => !(value.mode === "yearly" && (value.rangeStartMonth || value.rangeEndMonth)), {
    message: "rangeStartMonth and rangeEndMonth are only valid in monthly mode",
    path: ["rangeStartMonth"],
  });

export const categoryQuerySchema = z
  .object({
    year: positiveYear.optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
    type: z.enum(["INCOME", "EXPENSE"]).optional(),
  })
  .refine((value) => !(value.month && !value.year), {
    message: "year is required when month is provided",
    path: ["month"],
  });

export type SummaryQuery = z.infer<typeof summaryQuerySchema>;
export type TrendQuery = z.infer<typeof trendQuerySchema>;
export type CategoryQuery = z.infer<typeof categoryQuerySchema>;
