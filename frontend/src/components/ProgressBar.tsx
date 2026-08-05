interface ProgressBarProps {
  value: number;
  label: string;
  active?: boolean;
}

export function ProgressBar({ value, label, active = false }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="space-y-1.5" aria-label={label}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-ink-muted">{label}</span>
        <span className="font-mono text-ink">{Math.round(clamped)}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-line/70">
        <div
          className={`h-full rounded-full bg-accent transition-[width] duration-300 ease-out ${
            active && clamped < 100 ? "progress-bar-active" : ""
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
