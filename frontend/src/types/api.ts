export type BillType = "INCOME" | "EXPENSE";

export type Bill = {
  id: number;
  amount: number;
  type: BillType;
  category: string;
  note: string;
  date: string;
  createdAt: string;
  updatedAt: string;
};

export type Summary = {
  income: number;
  expense: number;
  balance: number;
};

export type TrendMode = "monthly" | "yearly";

export type TrendPoint = {
  key: string;
  income: number;
  expense: number;
  balance: number;
};

export type TrendDataset = {
  label: string;
  points: TrendPoint[];
};

export type TrendResponse = {
  mode: TrendMode;
  datasets: TrendDataset[];
};

export type CategoryBreakdown = {
  category: string;
  income: number;
  expense: number;
  total: number;
};
