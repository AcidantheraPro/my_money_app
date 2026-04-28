import { formatCurrency } from "../../lib/format";
import type { Summary } from "../../types/api";

type Props = {
  summary: Summary;
};

function Card({ label, value, color }: { label: string; value: number; color: string }): JSX.Element {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      <div className={`mt-2 text-xl font-semibold ${color}`}>{formatCurrency(value)}</div>
    </div>
  );
}

export function SummaryCards({ summary }: Props): JSX.Element {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Card label="总收入" value={summary.income} color="text-emerald-600 dark:text-emerald-400" />
      <Card label="总支出" value={summary.expense} color="text-rose-600 dark:text-rose-400" />
      <Card label="结余" value={summary.balance} color="text-blue-600 dark:text-blue-400" />
    </section>
  );
}
