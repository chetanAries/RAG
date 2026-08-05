interface LoadingStateProps {
  label: string;
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-ink-muted">
      <span
        className="inline-block size-3.5 animate-spin rounded-full border-2 border-line border-t-accent"
        aria-hidden
      />
      <span>{label}</span>
    </div>
  );
}
