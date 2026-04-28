import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { TopNav } from "../components/layout/TopNav";
import { BillFormModal } from "../components/bills/BillFormModal";
import { formatCurrency } from "../lib/format";
import type { Bill } from "../types/api";

type Props = {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  bills: Bill[];
  loading: boolean;
  year: number;
  month?: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number | undefined) => void;
  onBackDashboard: () => void;
  onCreate: (payload: {
    amount: number;
    type: "INCOME" | "EXPENSE";
    category: string;
    note?: string;
    date: string;
  }) => Promise<void>;
  onUpdate: (
    id: number,
    payload: Partial<{
      amount: number;
      type: "INCOME" | "EXPENSE";
      category: string;
      note?: string;
      date: string;
    }>,
  ) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  mutationLoading: boolean;
};

export function BillsPage({
  darkMode,
  onToggleDarkMode,
  bills,
  loading,
  year,
  month,
  onYearChange,
  onMonthChange,
  onBackDashboard,
  onCreate,
  onUpdate,
  onDelete,
  mutationLoading,
}: Props): JSX.Element {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);

  const years = useMemo(() => Array.from({ length: 8 }, (_, idx) => new Date().getFullYear() - idx), []);

  return (
    <>
      <TopNav
        title="账单管理"
        subtitle="新增 / 编辑 / 删除"
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
      />

      <main className="mx-auto w-full max-w-5xl space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <select
                value={year}
                onChange={(event) => onYearChange(Number(event.target.value))}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <select
                value={month ?? ""}
                onChange={(event) => onMonthChange(event.target.value ? Number(event.target.value) : undefined)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">全年</option>
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                  <option key={m} value={m}>
                    {m}月
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onBackDashboard}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
              >
                返回概览
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-sm text-white"
              >
                <Plus size={14} />
                新增
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {loading ? (
            <div className="p-4 text-sm text-slate-500 dark:text-slate-400">加载中...</div>
          ) : bills.length === 0 ? (
            <div className="p-4 text-sm text-slate-500 dark:text-slate-400">暂无账单</div>
          ) : (
            <ul className="space-y-2 p-2">
              {bills.map((bill) => (
                <li
                  key={bill.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {bill.category} · {bill.type === "INCOME" ? "收入" : "支出"}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {bill.date} {bill.note ? `· ${bill.note}` : ""}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className={`text-sm font-semibold ${bill.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}>
                      {bill.type === "INCOME" ? "+" : "-"}
                      {formatCurrency(bill.amount)}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(bill);
                        setOpen(true);
                      }}
                      className="rounded-lg border border-slate-300 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = window.confirm("确认删除这条账单吗？");
                        if (!ok) {
                          return;
                        }
                        await onDelete(bill.id);
                      }}
                      className="rounded-lg border border-rose-200 p-2 text-rose-600 dark:border-rose-900"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <BillFormModal
        open={open}
        initial={editing}
        onClose={() => setOpen(false)}
        onSubmit={async (payload) => {
          if (editing) {
            await onUpdate(editing.id, payload);
            return;
          }
          await onCreate(payload);
        }}
      />

      {mutationLoading ? (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-slate-900 px-3 py-2 text-xs text-white">
          正在保存变更...
        </div>
      ) : null}
    </>
  );
}
