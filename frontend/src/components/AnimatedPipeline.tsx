import type { PipelinePhase } from "../types/pipeline";
import { INGEST_STEPS, QUERY_STEPS } from "../types/pipeline";

interface AnimatedPipelineProps {
  phase: PipelinePhase;
  ingestProgress: number;
  queryProgress: number;
}

function activeStepIndex(progress: number, total: number): number {
  if (progress <= 0) return -1;
  if (progress >= 100) return total;
  return Math.min(total - 1, Math.floor((progress / 100) * total));
}

function StepList({
  steps,
  progress,
  running,
}: {
  steps: readonly string[];
  progress: number;
  running: boolean;
}) {
  const active = activeStepIndex(progress, steps.length);

  return (
    <ol className="space-y-2">
      {steps.map((step, index) => {
        const done = active > index || progress >= 100;
        const current = running && active === index;
        return (
          <li
            key={step}
            className={`flex items-center gap-3 rounded-lg px-2 py-1.5 transition-colors ${
              current ? "bg-accent-soft" : ""
            }`}
          >
            <span
              className={`relative flex size-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                done
                  ? "border-accent bg-accent text-white"
                  : current
                    ? "animate-pipeline-pulse border-accent bg-panel text-accent"
                    : "border-line bg-panel text-ink-muted"
              }`}
            >
              {done ? "✓" : index + 1}
            </span>
            <span
              className={`text-sm ${
                done || current ? "font-semibold text-ink" : "text-ink-muted"
              }`}
            >
              {step}
            </span>
            {current && (
              <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide text-accent">
                live
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function AnimatedPipeline({
  phase,
  ingestProgress,
  queryProgress,
}: AnimatedPipelineProps) {
  const showIngest = phase === "ingesting" || ingestProgress > 0;
  const showQuery = phase === "querying" || queryProgress > 0;

  return (
    <div className="space-y-4 rounded-xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">Pipeline</h3>
        <div className="flex items-center gap-1.5">
          {["Ingest", "Retrieve", "Generate"].map((label, index) => {
            const lit =
              (index === 0 && (phase === "ingesting" || ingestProgress === 100)) ||
              (index === 1 &&
                (phase === "querying" ||
                  (queryProgress > 0 && queryProgress < 75))) ||
              (index === 2 &&
                (queryProgress >= 75 || phase === "ready"));
            return (
              <div key={label} className="flex items-center gap-1.5">
                {index > 0 && (
                  <span
                    className={`h-px w-4 ${
                      lit ? "bg-accent" : "bg-line"
                    } transition-colors`}
                  />
                )}
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    lit
                      ? "bg-accent-soft text-accent"
                      : "bg-line/50 text-ink-muted"
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {phase === "ingesting" || showIngest ? (
        <div className="animate-fade-up space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Ingest flow
          </p>
          <StepList
            steps={INGEST_STEPS}
            progress={ingestProgress}
            running={phase === "ingesting"}
          />
        </div>
      ) : null}

      {phase === "querying" || showQuery ? (
        <div className="animate-fade-up space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            Query flow
          </p>
          <StepList
            steps={QUERY_STEPS}
            progress={queryProgress}
            running={phase === "querying"}
          />
        </div>
      ) : null}

      {phase !== "ingesting" &&
        phase !== "querying" &&
        ingestProgress === 0 &&
        queryProgress === 0 && (
          <p className="text-sm text-ink-muted">
            Run ingest or submit a question to animate the pipeline stages.
          </p>
        )}
    </div>
  );
}
