export type ServiceState = "ok" | "down" | "missing" | "warning";

export interface ServiceCheck {
  id: string;
  name: string;
  required: boolean;
  state: ServiceState;
  detail: string;
  hint?: string;
}

export interface SystemStatus {
  checkedAt: string;
  overall: "ready" | "degraded" | "down";
  services: ServiceCheck[];
}
