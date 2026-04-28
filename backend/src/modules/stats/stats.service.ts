import { prisma } from "../../lib/prisma.js";
import type { CategoryQuery, SummaryQuery, TrendQuery } from "./stats.schemas.js";

type DateRange = {
  gte: Date;
  lt: Date;
};

type TrendPoint = {
  key: string;
  income: number;
  expense: number;
  balance: number;
};

type TrendDataset = {
  label: string;
  points: TrendPoint[];
};

function centsToAmount(cents: number): number {
  return Number((cents / 100).toFixed(2));
}

function roundAmount(amount: number): number {
  return Number(amount.toFixed(2));
}

function getDateRange(year?: number, month?: number): DateRange | undefined {
  if (!year) {
    return undefined;
  }

  if (month) {
    return {
      gte: new Date(year, month - 1, 1),
      lt: new Date(year, month, 1),
    };
  }

  return {
    gte: new Date(year, 0, 1),
    lt: new Date(year + 1, 0, 1),
  };
}

function monthLabel(month: number): string {
  return `${String(month).padStart(2, "0")}月`;
}

function buildMonthlySkeleton(start = 1, end = 12): TrendPoint[] {
  const points: TrendPoint[] = [];

  for (let month = start; month <= end; month += 1) {
    points.push({
      key: monthLabel(month),
      income: 0,
      expense: 0,
      balance: 0,
    });
  }

  return points;
}

function buildYearlySkeleton(years: number[]): TrendPoint[] {
  return years.map((year) => ({
    key: String(year),
    income: 0,
    expense: 0,
    balance: 0,
  }));
}

export async function getSummary(query: SummaryQuery): Promise<{ income: number; expense: number; balance: number }> {
  const occurredAt = getDateRange(query.year, query.month);

  const rows = await prisma.bill.groupBy({
    by: ["type"],
    where: occurredAt ? { occurredAt } : {},
    _sum: {
      amountCents: true,
    },
  });

  let income = 0;
  let expense = 0;

  for (const row of rows) {
    const sum = row._sum.amountCents ?? 0;

    if (row.type === "INCOME") {
      income += sum;
    } else {
      expense += sum;
    }
  }

  return {
    income: centsToAmount(income),
    expense: centsToAmount(expense),
    balance: centsToAmount(income - expense),
  };
}

async function getMonthlyDataset(year: number, label: string, startMonth = 1, endMonth = 12): Promise<TrendDataset> {
  const points = buildMonthlySkeleton(startMonth, endMonth);
  const indexByMonth = new Map<number, number>();

  points.forEach((_, idx) => {
    indexByMonth.set(startMonth + idx, idx);
  });

  const bills = await prisma.bill.findMany({
    where: {
      occurredAt: {
        gte: new Date(year, startMonth - 1, 1),
        lt: new Date(year, endMonth, 1),
      },
    },
    select: {
      type: true,
      amountCents: true,
      occurredAt: true,
    },
  });

  for (const bill of bills) {
    const month = bill.occurredAt.getMonth() + 1;
    const index = indexByMonth.get(month);

    if (index === undefined) {
      continue;
    }

    const amount = centsToAmount(bill.amountCents);

    if (bill.type === "INCOME") {
      points[index].income = roundAmount(points[index].income + amount);
    } else {
      points[index].expense = roundAmount(points[index].expense + amount);
    }

    points[index].balance = roundAmount(points[index].income - points[index].expense);
  }

  return { label, points };
}

async function getYearlyDataset(label: string): Promise<TrendDataset> {
  const rows = await prisma.bill.findMany({
    select: {
      type: true,
      amountCents: true,
      occurredAt: true,
    },
  });

  const yearSet = new Set<number>();

  for (const row of rows) {
    yearSet.add(row.occurredAt.getFullYear());
  }

  if (yearSet.size === 0) {
    return { label, points: [] };
  }

  const years = Array.from(yearSet).sort((a, b) => a - b);
  const points = buildYearlySkeleton(years);
  const indexByYear = new Map<number, number>();

  years.forEach((year, idx) => indexByYear.set(year, idx));

  for (const row of rows) {
    const year = row.occurredAt.getFullYear();
    const index = indexByYear.get(year);

    if (index === undefined) {
      continue;
    }

    const amount = centsToAmount(row.amountCents);

    if (row.type === "INCOME") {
      points[index].income = roundAmount(points[index].income + amount);
    } else {
      points[index].expense = roundAmount(points[index].expense + amount);
    }

    points[index].balance = roundAmount(points[index].income - points[index].expense);
  }

  return {
    label,
    points,
  };
}

export async function getTrend(query: TrendQuery): Promise<{ mode: "monthly" | "yearly"; datasets: TrendDataset[] }> {
  if (query.mode === "yearly") {
    const dataset = await getYearlyDataset("年度趋势");
    return { mode: "yearly", datasets: [dataset] };
  }

  const start = query.rangeStartMonth ?? 1;
  const end = query.rangeEndMonth ?? 12;

  if (query.compareYearA && query.compareYearB) {
    const [a, b] = await Promise.all([
      getMonthlyDataset(query.compareYearA, `${query.compareYearA}年`, start, end),
      getMonthlyDataset(query.compareYearB, `${query.compareYearB}年`, start, end),
    ]);

    return {
      mode: "monthly",
      datasets: [a, b],
    };
  }

  const dataset = await getMonthlyDataset(query.year as number, `${query.year}年`, start, end);

  return {
    mode: "monthly",
    datasets: [dataset],
  };
}

export async function getCategoryBreakdown(query: CategoryQuery): Promise<
  Array<{ category: string; income: number; expense: number; total: number }>
> {
  const occurredAt = getDateRange(query.year, query.month);

  const bills = await prisma.bill.findMany({
    where: {
      ...(occurredAt ? { occurredAt } : {}),
      ...(query.type ? { type: query.type } : {}),
    },
    select: {
      category: true,
      type: true,
      amountCents: true,
    },
  });

  const map = new Map<string, { income: number; expense: number }>();

  for (const bill of bills) {
    const current = map.get(bill.category) ?? { income: 0, expense: 0 };
    const amount = centsToAmount(bill.amountCents);

    if (bill.type === "INCOME") {
      current.income = roundAmount(current.income + amount);
    } else {
      current.expense = roundAmount(current.expense + amount);
    }

    map.set(bill.category, current);
  }

  return Array.from(map.entries())
    .map(([category, value]) => ({
      category,
      income: value.income,
      expense: value.expense,
      total: roundAmount(value.income + value.expense),
    }))
    .sort((a, b) => b.total - a.total);
}
