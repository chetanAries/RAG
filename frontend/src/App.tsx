import { useState } from "react";
import { getErrorMessage } from "./api/client";
import {
  useAskMutation,
  useHealthQuery,
  useIngestMutation,
  useSystemStatusQuery,
} from "./api/hooks";
import { PipelineStatus } from "./components/PipelineStatus";
import { PromptViewer } from "./components/PromptViewer";
import { QueryPanel } from "./components/QueryPanel";
import { RetrievedChunks } from "./components/RetrievedChunks";
import { ThemeToggle } from "./components/ThemeToggle";
import { useSimulatedProgress } from "./hooks/useSimulatedProgress";
import { useTheme } from "./hooks/useTheme";

function App() {
  const [question, setQuestion] = useState("");
  const { theme, toggleTheme } = useTheme();

  const healthQuery = useHealthQuery();
  const statusQuery = useSystemStatusQuery();
  const ingestMutation = useIngestMutation();
  const askMutation = useAskMutation();

  const apiOnline = healthQuery.isSuccess;
  const queryLoading = askMutation.isPending;
  const ingestLoading = ingestMutation.isPending;
  const busy =
    healthQuery.isFetching ||
    statusQuery.isFetching ||
    ingestLoading ||
    queryLoading;

  const ingestProgress = useSimulatedProgress({
    active: ingestLoading,
    success: ingestMutation.isSuccess && !ingestLoading,
  });

  const queryProgress = useSimulatedProgress({
    active: queryLoading,
    success: askMutation.isSuccess && !queryLoading,
  });

  const phase = ingestLoading
    ? "ingesting"
    : queryLoading
      ? "querying"
      : healthQuery.isFetching && !healthQuery.isSuccess
        ? "checking"
        : healthQuery.isError
          ? "offline"
          : askMutation.isError || ingestMutation.isError
            ? "error"
            : "ready";

  const queryResult = askMutation.data;

  function refreshStatus() {
    void healthQuery.refetch();
    void statusQuery.refetch();
  }

  return (
    <div className="min-h-screen px-3 py-4 sm:px-4 sm:py-5 md:px-6 lg:px-8">
      <header className="mx-auto mb-5 flex max-w-[1600px] flex-col gap-4 border-b border-line pb-4 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Retrieval workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            RAG Explorer
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
            Ingest PDFs, inspect retrieved context, and watch the prompt that
            reaches Groq.
          </p>
        </div>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[minmax(240px,300px)_minmax(0,1fr)_minmax(280px,380px)] xl:items-stretch xl:gap-5">
        <aside className="order-1 rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur-sm xl:min-h-[calc(100vh-9rem)]">
          <PipelineStatus
            phase={phase}
            apiOnline={apiOnline}
            healthLoading={healthQuery.isFetching}
            ingestLoading={ingestLoading}
            ingestProgress={ingestProgress}
            queryProgress={queryProgress}
            lastIngest={ingestMutation.data ?? null}
            healthError={
              healthQuery.isError ? getErrorMessage(healthQuery.error) : null
            }
            ingestError={
              ingestMutation.isError
                ? getErrorMessage(ingestMutation.error)
                : null
            }
            systemStatus={statusQuery.data}
            statusLoading={statusQuery.isFetching}
            statusError={statusQuery.isError}
            statusErrorMessage={
              statusQuery.isError
                ? getErrorMessage(statusQuery.error)
                : null
            }
            onRefresh={refreshStatus}
            onIngest={() => ingestMutation.mutate()}
            actionsDisabled={busy}
          />
        </aside>

        <main className="order-2 rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur-sm xl:min-h-[calc(100vh-9rem)]">
          <QueryPanel
            question={question}
            answer={queryResult?.answer ?? ""}
            isLoading={queryLoading}
            progress={queryProgress}
            error={
              askMutation.isError ? getErrorMessage(askMutation.error) : null
            }
            disabled={!apiOnline || ingestLoading}
            onQuestionChange={setQuestion}
            onSubmit={() => {
              const trimmed = question.trim();
              if (!trimmed) return;
              askMutation.mutate(trimmed);
            }}
          />
        </main>

        <aside className="order-3 flex flex-col gap-5 rounded-2xl border border-line bg-panel/80 p-4 backdrop-blur-sm md:col-span-2 xl:col-span-1 xl:min-h-[calc(100vh-9rem)]">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Right panel
          </p>
          <RetrievedChunks
            chunks={queryResult?.chunks ?? []}
            isLoading={queryLoading}
            error={
              askMutation.isError ? getErrorMessage(askMutation.error) : null
            }
          />
          <PromptViewer
            prompt={queryResult?.prompt ?? ""}
            isLoading={queryLoading}
            error={
              askMutation.isError ? getErrorMessage(askMutation.error) : null
            }
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
