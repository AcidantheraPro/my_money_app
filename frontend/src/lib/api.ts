import axios from "axios";
import type { Bill, CategoryBreakdown, Summary, TrendResponse } from "../types/api";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

type ApiResponse<T> = {
  data: T;
};

export type BillPayload = {
  amount: number;
  type: "INCOME" | "EXPENSE";
  category: string;
  note?: string;
  date: string;
};

export type BillQuery = {
  year?: number;
  month?: number;
  type?: "INCOME" | "EXPENSE";
  category?: string;
};

export type TrendQuery = {
  mode: "monthly" | "yearly";
  year?: number;
  compareYearA?: number;
  compareYearB?: number;
  rangeStartMonth?: number;
  rangeEndMonth?: number;
};

export async function fetchBills(query?: BillQuery): Promise<Bill[]> {
  const response = await api.get<ApiResponse<Bill[]>>("/bills", { params: query });
  return response.data.data;
}

export async function createBill(payload: BillPayload): Promise<Bill> {
  const response = await api.post<ApiResponse<Bill>>("/bills", payload);
  return response.data.data;
}

export async function updateBill(id: number, payload: Partial<BillPayload>): Promise<Bill> {
  const response = await api.put<ApiResponse<Bill>>(`/bills/${id}`, payload);
  return response.data.data;
}

export async function deleteBill(id: number): Promise<void> {
  await api.delete(`/bills/${id}`);
}

export async function fetchSummary(params?: { year?: number; month?: number }): Promise<Summary> {
  const response = await api.get<ApiResponse<Summary>>("/stats/summary", { params });
  return response.data.data;
}

export async function fetchTrend(query: TrendQuery): Promise<TrendResponse> {
  const response = await api.get<ApiResponse<TrendResponse>>("/stats/trend", { params: query });
  return response.data.data;
}

export async function fetchCategory(params?: {
  year?: number;
  month?: number;
  type?: "INCOME" | "EXPENSE";
}): Promise<CategoryBreakdown[]> {
  const response = await api.get<ApiResponse<CategoryBreakdown[]>>("/stats/category", { params });
  return response.data.data;
}
