import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendResponse } from "../../types/api";

const palette = ["#2563eb", "#14b8a6", "#f97316", "#9333ea", "#e11d48"];

type Props = {
  trend: TrendResponse;
  metric: "income" | "expense" | "balance";
};

function normalizeData(trend: TrendResponse): Array<Record<string, string | number>> {
  if (!trend.datasets.length) {
    return [];
  }

  const pointCount = trend.datasets[0].points.length;
  const merged: Array<Record<string, string | number>> = [];

  for (let index = 0; index < pointCount; index += 1) {
    const row: Record<string, string | number> = {
      key: trend.datasets[0].points[index]?.key ?? "",
    };

    for (const dataset of trend.datasets) {
      row[`${dataset.label}-income`] = dataset.points[index]?.income ?? 0;
      row[`${dataset.label}-expense`] = dataset.points[index]?.expense ?? 0;
      row[`${dataset.label}-balance`] = dataset.points[index]?.balance ?? 0;
    }

    merged.push(row);
  }

  return merged;
}

export function TrendLineChart({ trend, metric }: Props): JSX.Element {
  const data = normalizeData(trend);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {trend.mode === "monthly" ? "每月收支趋势" : "每年收支趋势"}
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
            <XAxis dataKey="key" stroke="#64748b" />
            <YAxis stroke="#64748b" />
            <Tooltip />
            <Legend />
            {trend.datasets.map((dataset, idx) => (
              <Line
                key={`${dataset.label}-${metric}`}
                type="monotone"
                dataKey={`${dataset.label}-${metric}`}
                name={`${dataset.label} ${metric === "income" ? "收入" : metric === "expense" ? "支出" : "结余"}`}
                stroke={palette[idx % palette.length]}
                strokeWidth={2}
                dot={{ r: 2 }}
                activeDot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
