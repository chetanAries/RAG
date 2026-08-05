import { ErrorBanner } from "./ErrorBanner";
import { LoadingState } from "./LoadingState";
import { ProgressBar } from "./ProgressBar";

interface QueryPanelProps {
  question: string;
  answer: string;
  isLoading: boolean;
  progress: number;
  error: string | null;
  disabled: boolean;
  onQuestionChange: (value: string) => void;
  onSubmit: () => void;
}

export function QueryPanel({
  question,
  answer,
  isLoading,
  progress,
  error,
  disabled,
  onQuestionChange,
  onSubmit,
}: QueryPanelProps) {
  return (
    <section className="flex h-full flex-col gap-4 sm:gap-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          Center panel
        </p>
        <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
          Ask the corpus
        </h2>
      </header>

      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">
            Question
          </span>
          <textarea
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            rows={4}
            disabled={isLoading}
            placeholder="Ask something grounded in your ingested PDFs…"
            className="w-full resize-y rounded-xl border border-line bg-panel px-3.5 py-3 text-base leading-relaxed text-ink outline-none ring-accent/30 transition placeholder:text-ink-muted/70 focus:border-accent focus:ring-2 disabled:opacity-60"
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={disabled || isLoading || !question.trim()}
            className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent dark:text-paper dark:hover:bg-accent/90"
          >
            {isLoading ? "Running query…" : "Submit query"}
          </button>
          {isLoading && <LoadingState label="Waiting for Groq…" />}
        </div>
      </form>

      {(isLoading || progress > 0) && (
        <ProgressBar
          value={progress}
          label="Query progress"
          active={isLoading}
        />
      )}

      <ErrorBanner title="Query error" message={error} />

      <div className="flex min-h-[12rem] flex-1 flex-col rounded-xl border border-line bg-panel p-4 shadow-[0_1px_0_rgba(26,35,50,0.04)] dark:shadow-none lg:min-h-0">
        <h3 className="text-sm font-semibold text-ink">Answer</h3>
        <div className="mt-3 min-h-0 flex-1 overflow-auto">
          {isLoading && !answer ? (
            <p className="text-sm text-ink-muted">
              Embedding query, searching ChromaDB, and generating an answer…
            </p>
          ) : answer ? (
            <p className="animate-fade-up whitespace-pre-wrap text-base leading-relaxed text-ink">
              {answer}
            </p>
          ) : (
            <p className="text-sm text-ink-muted">
              The model answer will appear here after you submit a question.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
