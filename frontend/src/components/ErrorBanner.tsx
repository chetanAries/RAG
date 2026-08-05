interface ErrorBannerProps {
  title?: string;
  message: string | null;
}

export function ErrorBanner({
  title = "Backend error",
  message,
}: ErrorBannerProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="animate-fade-up rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-danger dark:border-danger/40 dark:bg-danger/10"
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-1 whitespace-pre-wrap leading-relaxed">{message}</p>
    </div>
  );
}
