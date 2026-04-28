import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { CategoryBreakdown } from "../../types/api";

const colors = ["#2563eb", "#14b8a6", "#f97316", "#9333ea", "#e11d48", "#06b6d4", "#84cc16"];

type Props = {
  data: CategoryBreakdown[];
  type: "INCOME" | "EXPENSE";
};

export function CategoryPieChart({ data, type }: Props): JSX.Element {
  const chartData = data
    .map((item) => ({
      name: item.category,
      value: type === "INCOME" ? item.income : item.expense,
    }))
    .filter((item) => item.value > 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
        分类占比（{type === "INCOME" ? "收入" : "支出"}）
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={110} label>
              {chartData.map((entry, index) => (
                <Cell key={`${entry.name}-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
