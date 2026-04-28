import { AppError } from "../../lib/app-error.js";
import { prisma } from "../../lib/prisma.js";
import type { CreateBillInput, ListBillsQuery, UpdateBillInput } from "./bills.schemas.js";

type BillDto = {
  id: number;
  amount: number;
  type: "INCOME" | "EXPENSE";
  category: string;
  note: string;
  date: string;
  createdAt: string;
  updatedAt: string;
};

function amountToCents(amount: number): number {
  return Math.round(amount * 100);
}

function centsToAmount(cents: number): number {
  return Number((cents / 100).toFixed(2));
}

function parseDateInput(date: string): Date {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    throw new AppError("Invalid date value");
  }

  return parsed;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toBillDto(bill: {
  id: number;
  amountCents: number;
  type: "INCOME" | "EXPENSE";
  category: string;
  note: string | null;
  occurredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}): BillDto {
  return {
    id: bill.id,
    amount: centsToAmount(bill.amountCents),
    type: bill.type,
    category: bill.category,
    note: bill.note ?? "",
    date: formatDate(bill.occurredAt),
    createdAt: bill.createdAt.toISOString(),
    updatedAt: bill.updatedAt.toISOString(),
  };
}

function buildOccurredAtFilter(query: Pick<ListBillsQuery, "year" | "month">): { gte: Date; lt: Date } | undefined {
  if (!query.year) {
    return undefined;
  }

  if (query.month) {
    return {
      gte: new Date(query.year, query.month - 1, 1),
      lt: new Date(query.year, query.month, 1),
    };
  }

  return {
    gte: new Date(query.year, 0, 1),
    lt: new Date(query.year + 1, 0, 1),
  };
}

export async function createBill(input: CreateBillInput): Promise<BillDto> {
  const bill = await prisma.bill.create({
    data: {
      amountCents: amountToCents(input.amount),
      type: input.type,
      category: input.category,
      note: input.note?.trim() || null,
      occurredAt: parseDateInput(input.date),
    },
  });

  return toBillDto(bill);
}

export async function listBills(query: ListBillsQuery): Promise<BillDto[]> {
  const occurredAt = buildOccurredAtFilter(query);

  const bills = await prisma.bill.findMany({
    where: {
      ...(occurredAt ? { occurredAt } : {}),
      ...(query.type ? { type: query.type } : {}),
      ...(query.category ? { category: query.category } : {}),
    },
    orderBy: [{ occurredAt: "desc" }, { id: "desc" }],
  });

  return bills.map((bill) =>
    toBillDto({
      ...bill,
      type: bill.type as "INCOME" | "EXPENSE",
    }),
  );
}

export async function updateBill(id: number, input: UpdateBillInput): Promise<BillDto> {
  const existing = await prisma.bill.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError("Bill not found", 404);
  }

  const bill = await prisma.bill.update({
    where: { id },
    data: {
      ...(typeof input.amount === "number" ? { amountCents: amountToCents(input.amount) } : {}),
      ...(input.type ? { type: input.type } : {}),
      ...(input.category ? { category: input.category } : {}),
      ...(typeof input.note === "string" ? { note: input.note.trim() || null } : {}),
      ...(input.date ? { occurredAt: parseDateInput(input.date) } : {}),
    },
  });

  return toBillDto({
    ...bill,
    type: bill.type as "INCOME" | "EXPENSE",
  });
}

export async function removeBill(id: number): Promise<void> {
  const existing = await prisma.bill.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError("Bill not found", 404);
  }

  await prisma.bill.delete({ where: { id } });
}
