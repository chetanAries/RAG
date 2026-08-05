import { useEffect, useState } from "react";
import type { RetrievedChunk } from "../types/api";
import { ErrorBanner } from "./ErrorBanner";
import { LoadingState } from "./LoadingState";

interface RetrievedChunksProps {
  chunks: RetrievedChunk[];
  isLoading: boolean;
  error?: string | null;
}

function formatScore(score: number | null): string {
  if (score === null || Number.isNaN(score)) return "—";
  return score.toFixed(4);
}

function previewText(content: string, max = 120): string {
  const compact = content.replace(/\s+/g, " ").trim();
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max)}…`;
}

export function RetrievedChunks({
  chunks,
  isLoading,
  error = null,
}: RetrievedChunksProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setExpanded({});
  }, [chunks]);

  function toggle(index: number) {
    setExpanded((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  function expandAll() {
    const next: Record<number, boolean> = {};
    chunks.forEach((_, index) => {
      next[index] = true;
    });
    setExpanded(next);
  }

  function collapseAll() {
    setExpanded({});
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-ink">
          Retrieved chunks
        </h3>
        <div className="flex items-center gap-2">
          {chunks.length > 0 && (
            <>
              <button
                type="button"
                onClick={expandAll}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Expand
              </button>
              <span className="text-ink-muted">·</span>
              <button
                type="button"
                onClick={collapseAll}
                className="text-xs font-semibold text-accent hover:underline"
              >
                Collapse
              </button>
            </>
          )}
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {chunks.length} / 4
          </span>
        </div>
      </header>

      <ErrorBanner title="Retrieval error" message={error} />

      <div className="min-h-0 flex-1 space-y-2 overflow-auto pr-1 sm:space-y-3">
        {isLoading && (
          <div className="rounded-xl border border-line bg-panel p-4">
            <LoadingState label="Fetching top chunks from ChromaDB…" />
          </div>
        )}

        {!isLoading && chunks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line bg-panel/70 p-4 text-sm text-ink-muted">
            Top matching chunks will show up here after a query.
          </p>
        ) : (
          chunks.map((chunk, index) => {
            const open = Boolean(expanded[index]);
            return (
              <article
                key={`${index}-${chunk.score ?? "na"}-${chunk.content.slice(0, 24)}`}
                className={`animate-fade-up rounded-xl border border-line bg-panel ${
                  isLoading ? "opacity-50" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  aria-expanded={open}
                  className="flex w-full items-start gap-3 p-3.5 text-left"
                >
                  <span
                    className={`mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded border border-line text-xs text-ink-muted transition-transform ${
                      open ? "rotate-90" : ""
                    }`}
                    aria-hidden
                  >
                    ›
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-accent">
                        Chunk {index + 1}
                      </span>
                      <span className="font-mono text-xs text-ink-muted">
                        score {formatScore(chunk.score)}
                      </span>
                    </div>
                    {!open && (
                      <p className="truncate text-sm text-ink-muted">
                        {previewText(chunk.content)}
                      </p>
                    )}
                  </div>
                </button>

                {open && (
                  <div className="border-t border-line px-3.5 pb-3.5 pt-3">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {chunk.content}
                    </p>
                    {Object.keys(chunk.metadata).length > 0 && (
                      <pre className="mt-3 overflow-x-auto rounded-lg bg-paper px-2.5 py-2 font-mono text-[11px] leading-snug text-ink-muted">
                        {JSON.stringify(chunk.metadata, null, 2)}
                      </pre>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
