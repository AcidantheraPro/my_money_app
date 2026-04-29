import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dashboard } from "./pages/Dashboard";
import { BillsPage } from "./pages/Bills";
import {
  createBill,
  deleteBill,
  fetchBills,
  fetchCategory,
  fetchSummary,
  fetchTrend,
  updateBill,
  type TrendQuery,
} from "./lib/api";

function thisYear(): number {
  return new Date().getFullYear();
}

export default function App(): JSX.Element {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"dashboard" | "bills">("dashboard");
  const [darkMode, setDarkMode] = useState(false);

  const [selectedYear, setSelectedYear] = useState<number>(thisYear());
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>(undefined);

  const [trendMode, setTrendMode] = useState<"monthly" | "yearly">("monthly");
  const [metric, setMetric] = useState<"income" | "expense" | "balance">("expense");
  const [compareEnabled, setCompareEnabled] = useState(false);
  const [compareYearA, setCompareYearA] = useState(thisYear() - 1);
  const [compareYearB, setCompareYearB] = useState(thisYear());
  const [rangeStartMonth, setRangeStartMonth] = useState(1);
  const [rangeEndMonth, setRangeEndMonth] = useState(12);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const summaryQuery = useQuery({
    queryKey: ["summary", selectedYear, selectedMonth],
    queryFn: () => fetchSummary({ year: selectedYear, month: selectedMonth }),
  });

  const trendQueryParams = useMemo<TrendQuery>(
    () => ({
      mode: trendMode,
      ...(trendMode === "monthly" ? { rangeStartMonth, rangeEndMonth } : {}),
      ...(trendMode === "yearly"
        ? {}
        : compareEnabled
        ? { compareYearA, compareYearB }
        : { year: selectedYear }),
    }),
    [trendMode, rangeStartMonth, rangeEndMonth, compareEnabled, compareYearA, compareYearB, selectedYear],
  );

  const trendQuery = useQuery({
    queryKey: ["trend", trendQueryParams],
    queryFn: () => fetchTrend(trendQueryParams),
  });

  const categoryQuery = useQuery({
    queryKey: ["category", selectedYear, selectedMonth],
    queryFn: () => fetchCategory({ year: selectedYear, month: selectedMonth }),
  });

  const billsQuery = useQuery({
    queryKey: ["bills", selectedYear, selectedMonth],
    queryFn: () => fetchBills({ year: selectedYear, month: selectedMonth }),
  });

  const refreshAll = async (): Promise<void> => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["bills"] }),
      queryClient.invalidateQueries({ queryKey: ["summary"] }),
      queryClient.invalidateQueries({ queryKey: ["trend"] }),
      queryClient.invalidateQueries({ queryKey: ["category"] }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: createBill,
    onSuccess: refreshAll,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Parameters<typeof updateBill>[1] }) => updateBill(id, payload),
    onSuccess: refreshAll,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBill,
    onSuccess: refreshAll,
  });

  return (
    <div className="min-h-screen">
      {tab === "dashboard" ? (
        <Dashboard
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((v) => !v)}
          year={selectedYear}
          month={selectedMonth}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          summary={summaryQuery.data}
          trend={trendQuery.data}
          category={categoryQuery.data ?? []}
          trendMode={trendMode}
          onTrendModeChange={setTrendMode}
          metric={metric}
          onMetricChange={setMetric}
          compareEnabled={compareEnabled}
          onCompareEnabledChange={setCompareEnabled}
          compareYearA={compareYearA}
          compareYearB={compareYearB}
          onCompareYearAChange={setCompareYearA}
          onCompareYearBChange={setCompareYearB}
          rangeStartMonth={rangeStartMonth}
          rangeEndMonth={rangeEndMonth}
          onRangeStartMonthChange={setRangeStartMonth}
          onRangeEndMonthChange={setRangeEndMonth}
          onOpenBills={() => setTab("bills")}
          loading={summaryQuery.isLoading || trendQuery.isLoading || categoryQuery.isLoading}
        />
      ) : (
        <BillsPage
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((v) => !v)}
          bills={billsQuery.data ?? []}
          loading={billsQuery.isLoading}
          year={selectedYear}
          month={selectedMonth}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          onBackDashboard={() => setTab("dashboard")}
          onCreate={async (payload) => {
            await createMutation.mutateAsync(payload);
          }}
          onUpdate={async (id, payload) => {
            await updateMutation.mutateAsync({ id, payload });
          }}
          onDelete={async (id) => deleteMutation.mutateAsync(id)}
          mutationLoading={createMutation.isPending || updateMutation.isPending || deleteMutation.isPending}
        />
      )}
    </div>
  );
}
