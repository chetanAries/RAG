import type { IngestSuccessResponse, SystemStatus } from "../types/api";
import type { PipelinePhase } from "../types/pipeline";
import { AnimatedPipeline } from "./AnimatedPipeline";
import { ErrorBanner } from "./ErrorBanner";
import { LoadingState } from "./LoadingState";
import { ProgressBar } from "./ProgressBar";
import { ServiceStatus } from "./ServiceStatus";

interface PipelineStatusProps {
  phase: PipelinePhase;
  apiOnline: boolean;
  healthLoading: boolean;
  ingestLoading: boolean;
  ingestProgress: number;
  queryProgress: number;
  lastIngest: IngestSuccessResponse | null;
  healthError: string | null;
  ingestError: string | null;
  systemStatus: SystemStatus | undefined;
  statusLoading: boolean;
  statusError: boolean;
  statusErrorMessage?: string | null;
  onRefresh: () => void;
  onIngest: () => void;
  actionsDisabled: boolean;
}

function PhaseBadge({ phase }: { phase: PipelinePhase }) {
  const styles: Record<PipelinePhase, string> = {
    checking: "bg-accent-soft text-accent",
    ready: "bg-accent-soft text-accent",
    offline: "bg-red-100 text-danger dark:bg-danger/20",
    ingesting: "bg-accent-soft text-accent",
    querying: "bg-accent-soft text-accent",
    error: "bg-red-100 text-danger dark:bg-danger/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${styles[phase]}`}
    >
      {phase}
    </span>
  );
}

export function PipelineStatus({
  phase,
  apiOnline,
  healthLoading,
  ingestLoading,
  ingestProgress,
  queryProgress,
  lastIngest,
  healthError,
  ingestError,
  systemStatus,
  statusLoading,
  statusError,
  statusErrorMessage = null,
  onRefresh,
  onIngest,
  actionsDisabled,
}: PipelineStatusProps) {
  return (
    <section className="flex h-full flex-col gap-4 sm:gap-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Left panel
        </p>
        <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Pipeline status
        </h2>
      </header>

      <ServiceStatus
        status={systemStatus}
        isLoading={statusLoading}
        isError={statusError}
        errorMessage={statusErrorMessage}
        backendOnline={apiOnline}
        onRefresh={onRefresh}
      />

      <div className="space-y-3 rounded-xl border border-line bg-panel p-4 shadow-[0_1px_0_rgba(26,35,50,0.04)] dark:shadow-none">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-ink-muted">API health</span>
          {healthLoading ? (
            <LoadingState label="Checking…" />
          ) : (
            <span
              className={`text-sm font-semibold ${
                apiOnline ? "text-accent" : "text-danger"
              }`}
            >
              {apiOnline ? "Online" : "Offline"}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-ink-muted">Phase</span>
          <PhaseBadge phase={phase} />
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onRefresh}
          disabled={actionsDisabled}
          className="flex-1 rounded-lg border border-line bg-panel px-3 py-2 text-sm font-semibold text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-50"
        >
          {healthLoading || statusLoading ? "Refreshing…" : "Refresh"}
        </button>
        <button
          type="button"
          onClick={onIngest}
          disabled={actionsDisabled || !apiOnline}
          className="flex-1 rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {ingestLoading ? "Ingesting…" : "Run ingest"}
        </button>
      </div>

      {(ingestLoading || ingestProgress > 0) && (
        <ProgressBar
          value={ingestProgress}
          label="Ingest progress"
          active={ingestLoading}
        />
      )}

      <AnimatedPipeline
        phase={phase}
        ingestProgress={ingestProgress}
        queryProgress={queryProgress}
      />

      {lastIngest ? (
        <div className="animate-fade-up space-y-2 rounded-xl border border-line bg-panel p-4">
          <h3 className="text-sm font-semibold text-ink">Last ingest</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
            <dt className="text-ink-muted">Files</dt>
            <dd className="font-medium">{lastIngest.filesScanned}</dd>
            <dt className="text-ink-muted">Pages</dt>
            <dd className="font-medium">{lastIngest.pagesLoaded}</dd>
            <dt className="text-ink-muted">Chunks</dt>
            <dd className="font-medium">{lastIngest.chunksCreated}</dd>
            <dt className="text-ink-muted">Collection</dt>
            <dd className="truncate font-mono text-xs">
              {lastIngest.collectionName}
            </dd>
          </dl>
          {lastIngest.filesLoaded.length > 0 && (
            <ul className="mt-3 max-h-32 space-y-1 overflow-auto border-t border-line pt-3 text-xs text-ink-muted sm:max-h-40">
              {lastIngest.filesLoaded.map((file) => (
                <li key={file} className="truncate font-mono">
                  {file}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-line bg-panel/70 p-4 text-sm text-ink-muted">
          No ingest run yet. Load PDFs from the data folder into ChromaDB.
        </p>
      )}

      <ErrorBanner title="Health error" message={healthError} />
      <ErrorBanner title="Ingest error" message={ingestError} />
    </section>
  );
}
