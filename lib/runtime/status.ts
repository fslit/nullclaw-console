export type RuntimeHealth = "ok" | "degraded" | "error" | "unknown";

export type RuntimeStatus = {
  online: boolean;
  ready: boolean;
  health: RuntimeHealth;
};

export type RuntimeStatusView = {
  label: "online" | "degraded" | "offline";
  tone: "ok" | "warn" | "error";
};

export function runtimeStatusView(status: RuntimeStatus): RuntimeStatusView {
  if (!status.online || status.health === "error") {
    return { label: "offline", tone: "error" };
  }

  if (!status.ready || status.health === "degraded" || status.health === "unknown") {
    return { label: "degraded", tone: "warn" };
  }

  return { label: "online", tone: "ok" };
}
