import type {
  ApiErrorResponse,
  IngestSuccessResponse,
  QuerySuccessResponse,
  SystemStatus,
} from "../types/api";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Empty string keeps relative `/api/*` paths (Vite proxy / same-origin). */
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(
  /\/$/,
  ""
);

function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

async function parseJson<T>(response: Response): Promise<T> {
  let data: unknown;

  try {
    data = await response.json();
  } catch {
    throw new ApiError(
      `Backend returned a non-JSON response (${response.status}).`,
      response.status
    );
  }

  if (!response.ok || (data as ApiErrorResponse)?.success === false) {
    const message =
      (data as ApiErrorResponse)?.message ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export async function checkHealth(): Promise<{ status: string }> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/health"));
  } catch {
    throw new ApiError(
      "Unable to reach backend. Check VITE_API_BASE_URL and that the API is running."
    );
  }

  if (!response.ok) {
    throw new ApiError(`Health check failed (${response.status}).`, response.status);
  }

  const data = (await response.json()) as { status?: string };
  if (data.status !== "ok") {
    throw new ApiError("Backend health check did not return status ok.");
  }

  return { status: "ok" };
}

export async function fetchSystemStatus(): Promise<SystemStatus> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/status"));
  } catch {
    throw new ApiError(
      "Unable to reach backend. Check VITE_API_BASE_URL and that the API is running."
    );
  }

  if (!response.ok) {
    throw new ApiError(
      `Status check failed (${response.status}).`,
      response.status
    );
  }

  return (await response.json()) as SystemStatus;
}

export async function runIngest(): Promise<IngestSuccessResponse> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/ingest"), { method: "POST" });
  } catch {
    throw new ApiError("Unable to reach backend during ingest.");
  }
  return parseJson<IngestSuccessResponse>(response);
}

export async function runQuery(query: string): Promise<QuerySuccessResponse> {
  let response: Response;
  try {
    response = await fetch(apiUrl("/api/query"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
  } catch {
    throw new ApiError("Unable to reach backend during query.");
  }
  return parseJson<QuerySuccessResponse>(response);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "An unexpected error occurred.";
}
