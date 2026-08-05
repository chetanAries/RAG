import { useEffect, useState } from "react";
import { ErrorBanner } from "./ErrorBanner";
import { LoadingState } from "./LoadingState";

interface PromptViewerProps {
  prompt: string;
  isLoading: boolean;
  error?: string | null;
}

export function PromptViewer({
  prompt,
  isLoading,
  error = null,
}: PromptViewerProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function handleCopy() {
    if (!prompt) return;
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setCopyError(null);
    } catch {
      setCopied(false);
      setCopyError("Could not copy prompt to the clipboard.");
    }
  }

  return (
    <section className="flex min-h-[14rem] flex-1 flex-col gap-3 lg:min-h-0">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-ink">
          Prompt viewer
        </h3>
        <div className="flex items-center gap-2">
          {isLoading && <LoadingState label="Building…" />}
          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!prompt}
            className="rounded-lg border border-line bg-panel px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? "Copied" : "Copy prompt"}
          </button>
        </div>
      </header>

      <ErrorBanner title="Prompt error" message={error || copyError} />

      <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-line bg-prompt p-3.5">
        {prompt ? (
          <pre
            className={`whitespace-pre-wrap font-mono text-xs leading-relaxed text-prompt-text/90 ${
              isLoading ? "opacity-50" : ""
            }`}
          >
            {prompt}
          </pre>
        ) : (
          <p className="font-mono text-xs text-prompt-text/50">
            {isLoading
              ? "Assembling context prompt…"
              : "The assembled RAG prompt will appear here."}
          </p>
        )}
      </div>
    </section>
  );
}
