import * as React from "react";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const tones: Record<string, { bg: string; text: string }> = {
  indigo: { bg: "bg-indigo-500/12", text: "text-indigo-600 dark:text-indigo-400" },
  emerald: { bg: "bg-emerald-500/12", text: "text-emerald-600 dark:text-emerald-400" },
  sky: { bg: "bg-sky-500/12", text: "text-sky-600 dark:text-sky-400" },
  amber: { bg: "bg-amber-500/12", text: "text-amber-600 dark:text-amber-400" },
  rose: { bg: "bg-rose-500/12", text: "text-rose-600 dark:text-rose-400" },
  violet: { bg: "bg-violet-500/12", text: "text-violet-600 dark:text-violet-400" },
};

export function KpiCard({
  label,
  value,
  delta,
  icon: Icon,
  tone = "indigo",
  hint,
}: {
  label: string;
  value: string | number;
  delta?: number;
  icon?: LucideIcon;
  tone?: keyof typeof tones;
  hint?: string;
}) {
  const t = tones[tone];
  const positive = (delta ?? 0) >= 0;
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
        </div>
        {Icon && (
          <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", t.bg)}>
            <Icon className={cn("h-5 w-5", t.text)} />
          </div>
        )}
      </div>
      {(delta !== undefined || hint) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta !== undefined && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
                positive
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
              )}
            >
              {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {Math.abs(delta)}%
            </span>
          )}
          {hint && <span className="text-muted-foreground">{hint}</span>}
        </div>
      )}
    </div>
  );
}
