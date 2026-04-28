import { Wallet } from "lucide-react";
import { ThemeToggle } from "../theme/ThemeToggle";

type Props = {
  title: string;
  subtitle?: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
};

export function TopNav({ title, subtitle, darkMode, onToggleDarkMode }: Props): JSX.Element {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-2 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
            <Wallet size={20} />
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</div>
            {subtitle ? <div className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</div> : null}
          </div>
        </div>
        <ThemeToggle darkMode={darkMode} onToggle={onToggleDarkMode} />
      </div>
    </header>
  );
}
