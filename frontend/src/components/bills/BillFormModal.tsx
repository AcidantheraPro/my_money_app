import { useEffect, useMemo, useState } from "react";
import type { Bill } from "../../types/api";

type Props = {
  open: boolean;
  initial?: Bill | null;
  onClose: () => void;
  onSubmit: (payload: {
    amount: number;
    type: "INCOME" | "EXPENSE";
    category: string;
    note?: string;
    date: string;
  }) => Promise<void>;
};

function today(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BillFormModal({ open, initial, onClose, onSubmit }: Props): JSX.Element | null {
  const [amount, setAmount] = useState(initial?.amount ?? 0);
  const [type, setType] = useState<"INCOME" | "EXPENSE">(initial?.type ?? "EXPENSE");
  const [category, setCategory] = useState(initial?.category ?? "餐饮");
  const [note, setNote] = useState(initial?.note ?? "");
  const [date, setDate] = useState(initial?.date ?? today());
  const [submitting, setSubmitting] = useState(false);

  const title = useMemo(() => (initial ? "编辑账单" : "新增账单"), [initial]);

  useEffect(() => {
    if (!open) {
      return;
    }

    setAmount(initial?.amount ?? 0);
    setType(initial?.type ?? "EXPENSE");
    setCategory(initial?.category ?? "餐饮");
    setNote(initial?.note ?? "");
    setDate(initial?.date ?? today());
  }, [open, initial]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/35 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-xl dark:bg-slate-900">
        <div className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">{title}</div>
        <form
          className="space-y-3"
          onSubmit={async (event) => {
            event.preventDefault();
            setSubmitting(true);
            try {
              await onSubmit({
                amount,
                type,
                category,
                note,
                date,
              });
              onClose();
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-slate-700 dark:text-slate-300">金额</span>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-slate-700 dark:text-slate-300">类型</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value as "INCOME" | "EXPENSE")}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="EXPENSE">支出</option>
              <option value="INCOME">收入</option>
            </select>
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-slate-700 dark:text-slate-300">分类</span>
            <input
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-slate-700 dark:text-slate-300">备注</span>
            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-slate-700 dark:text-slate-300">日期</span>
            <input
              required
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm dark:border-slate-700"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {submitting ? "提交中..." : "保存"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
