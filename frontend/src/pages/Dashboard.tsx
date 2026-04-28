import { ArrowRight, BarChart3 } from "lucide-react";
import { TopNav } from "../components/layout/TopNav";
import { SummaryCards } from "../components/ui/SummaryCards";
import { TrendLineChart } from "../components/charts/TrendLineChart";
import { CategoryPieChart } from "../components/charts/CategoryPieChart";
import type { CategoryBreakdown, Summary, TrendResponse } from "../types/api";

type Props = {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  year: number;
  month?: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number | undefined) => void;
  summary?: Summary;
  trend?: TrendResponse;
  category: CategoryBreakdown[];
  trendMode: "monthly" | "yearly";
  onTrendModeChange: (mode: "monthly" | "yearly") => void;
  metric: "income" | "expense" | "balance";
  onMetricChange: (metric: "income" | "expense" | "balance") => void;
  compareEnabled: boolean;
  onCompareEnabledChange: (enabled: boolean) => void;
  compareYearA: number;
  compareYearB: number;
  onCompareYearAChange: (year: number) => void;
  onCompareYearBChange: (year: number) => void;
  rangeStartMonth: number;
  rangeEndMonth: number;
  onRangeStartMonthChange: (value: number) => void;
  onRangeEndMonthChange: (value: number) => void;
  onOpenBills: () => void;
  loading: boolean;
};

function monthsOptions(): number[] {
  return Array.from({ length: 12 }, (_, idx) => idx + 1);
}

export function Dashboard({
  darkMode,
  onToggleDarkMode,
  year,
  month,
  onYearChange,
  onMonthChange,
  summary,
  trend,
  category,
  trendMode,
  onTrendModeChange,
  metric,
  onMetricChange,
  compareEnabled,
  onCompareEnabledChange,
  compareYearA,
  compareYearB,
  onCompareYearAChange,
  onCompareYearBChange,
  rangeStartMonth,
  rangeEndMonth,
  onRangeStartMonthChange,
  onRangeEndMonthChange,
  onOpenBills,
  loading,
}: Props): JSX.Element {
  const years = Array.from({ length: 8 }, (_, idx) => new Date().getFullYear() - idx);
  const monthList = monthsOptions();

  return (
    <>
      <TopNav
        title="记账概览"
        subtitle="月度 / 年度趋势与对比"
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
      />

      <main className="mx-auto w-full max-w-5xl space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">筛选</div>
            <button
              type="button"
              onClick={onOpenBills}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-sm text-white"
            >
              账单管理
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            <label className="text-xs text-slate-500 dark:text-slate-400">
              年份
              <select
                value={year}
                onChange={(event) => onYearChange(Number(event.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs text-slate-500 dark:text-slate-400">
              月份
              <select
                value={month ?? ""}
                onChange={(event) => onMonthChange(event.target.value ? Number(event.target.value) : undefined)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">全年</option>
                {monthList.map((m) => (
                  <option key={m} value={m}>
                    {m}月
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs text-slate-500 dark:text-slate-400">
              趋势维度
              <select
                value={trendMode}
                onChange={(event) => onTrendModeChange(event.target.value as "monthly" | "yearly")}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="monthly">按月</option>
                <option value="yearly">按年</option>
              </select>
            </label>

            <label className="text-xs text-slate-500 dark:text-slate-400">
              指标
              <select
                value={metric}
                onChange={(event) => onMetricChange(event.target.value as "income" | "expense" | "balance")}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="income">收入</option>
                <option value="expense">支出</option>
                <option value="balance">结余</option>
              </select>
            </label>

            <label className="text-xs text-slate-500 dark:text-slate-400">
              对比模式
              <select
                value={compareEnabled ? "on" : "off"}
                onChange={(event) => onCompareEnabledChange(event.target.value === "on")}
                disabled={trendMode === "yearly"}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="off">关闭</option>
                <option value="on">开启</option>
              </select>
            </label>
          </div>

          {trendMode === "monthly" && compareEnabled ? (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="text-xs text-slate-500 dark:text-slate-400">
                对比年份 A
                <input
                  type="number"
                  min={1970}
                  max={3000}
                  value={compareYearA}
                  onChange={(event) => onCompareYearAChange(Number(event.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                对比年份 B
                <input
                  type="number"
                  min={1970}
                  max={3000}
                  value={compareYearB}
                  onChange={(event) => onCompareYearBChange(Number(event.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                起始月份
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={rangeStartMonth}
                  onChange={(event) => onRangeStartMonthChange(Number(event.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
              <label className="text-xs text-slate-500 dark:text-slate-400">
                结束月份
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={rangeEndMonth}
                  onChange={(event) => onRangeEndMonthChange(Number(event.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            </div>
          ) : null}
        </section>

        {loading || !summary || !trend ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            数据加载中...
          </section>
        ) : (
          <>
            <SummaryCards summary={summary} />
            <TrendLineChart trend={trend} metric={metric} />
            <CategoryPieChart data={category} type="EXPENSE" />
          </>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <BarChart3 size={14} />
            Hover 查看详细数据；点击图例可切换线条显示
          </div>
        </section>
      </main>
    </>
  );
}
