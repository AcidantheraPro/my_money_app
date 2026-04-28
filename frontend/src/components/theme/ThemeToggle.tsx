import { Sun, Moon } from "lucide-react";

type Props = {
  darkMode: boolean;
  onToggle: () => void;
};

export function ThemeToggle({ darkMode, onToggle }: Props): JSX.Element {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
      aria-label="切换深色模式"
    >
      {darkMode ? <Moon size={16} /> : <Sun size={16} />}
      {darkMode ? "深色" : "浅色"}
    </button>
  );
}
