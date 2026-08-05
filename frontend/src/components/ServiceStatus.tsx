import type { ServiceCheck, ServiceState, SystemStatus } from "../types/api";
import { ErrorBanner } from "./ErrorBanner";
import { LoadingState } from "./LoadingState";

interface ServiceStatusProps {
  status: SystemStatus | undefined;
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string | null;
  backendOnline: boolean;
  onRefresh: () => void;
}

const STATE_STYLES: Record<ServiceState, string> = {
  ok: "bg-accent-soft text-accent",
  warning: "bg-amber-100 text-warn dark:bg-warn/20",
  down: "bg-red-100 text-danger dark:bg-danger/20",
  missing: "bg-red-100 text-danger dark:bg-danger/20",
  unknown: "bg-line/60 text-ink-muted",
};

const STATE_LABELS: Record<ServiceState, string> = {
  ok: "Running",
  warning: "Attention",
  down: "Not started",
  missing: "Not configured",
  unknown: "Unknown",
};

function offlineFallback(): SystemStatus {
  return {
    checkedAt: new Date().toISOString(),
    overall: "down",
    services: [
      {
        id: "backend",
        name: "Express API",
        required: true,
        state: "down",
        detail: "Backend is not reachable",
        hint: "Start the API (npm run dev:backend or docker compose up backend).",
      },
      {
        id: "chroma",
        name: "ChromaDB",
        required: true,
        state: "unknown",
        detail: "Cannot check while the API is offline",
        hint: "Start ChromaDB and set CHROMA_URL on the backend.",
      },
      {
        id: "nomic",
        name: "Nomic embeddings",
        required: true,
        state: "unknown",
        detail: "Cannot check while the API is offline",
      },
      {
        id: "groq",
        name: "Groq LLM",
        required: true,
        state: "unknown",
        detail: "Cannot check while the API is offline",
      },
      {
        id: "data",
        name: "Data folder",
        required: true,
        state: "unknown",
        detail: "Cannot check while the API is offline",
      },
    ],
  };
}

function ServiceRow({ service }: { service: ServiceCheck }) {
  return (
    <li className="rounded-lg border border-line bg-paper/50 p-3 dark:bg-paper/30">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{service.name}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
            {service.detail}
          </p>
          {service.hint && service.state !== "ok" && (
            <p className="mt-1.5 font-mono text-[11px] leading-snug text-warn">
              {service.hint}
            </p>
          )}
        </div>
        <span
          className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STATE_STYLES[service.state]}`}
        >
          {STATE_LABELS[service.state]}
        </span>
      </div>
    </li>
  );
}

export function ServiceStatus({
  status,
  isLoading,
  isError,
  errorMessage,
  backendOnline,
  onRefresh,
}: ServiceStatusProps) {
  const display =
    !backendOnline || isError ? offlineFallback() : status ?? offlineFallback();

  const blocked = display.services.filter(
    (service) =>
      service.required &&
      (service.state === "down" ||
        service.state === "missing" ||
        service.state === "warning")
  );

  return (
    <section className="space-y-3 rounded-xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">Required services</h3>
          <p className="text-xs text-ink-muted">
            Live checks for API, Chroma, keys, and data
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-ink transition hover:bg-paper disabled:opacity-50"
        >
          {isLoading ? "Checking…" : "Recheck"}
        </button>
      </div>

      {isLoading && (
        <LoadingState label="Checking required services…" />
      )}

      {isLoading && !status && backendOnline ? null : (
        <ul className={`space-y-2 ${isLoading ? "opacity-60" : ""}`}>
          {display.services.map((service) => (
            <ServiceRow key={service.id} service={service} />
          ))}
        </ul>
      )}

      <ErrorBanner
        title="Status check error"
        message={isError ? errorMessage ?? "Unable to load service status." : null}
      />

      {blocked.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-warn dark:border-warn/30 dark:bg-warn/10">
          <p className="font-semibold">
            {blocked.length} service{blocked.length === 1 ? "" : "s"} need
            attention before the pipeline can run fully.
          </p>
        </div>
      )}
    </section>
  );
}
