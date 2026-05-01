"use client";

import { useEffect, useState } from "react";
import { runtimeStatusView, type RuntimeStatus } from "@/lib/runtime/status";
import { cn } from "@/lib/utils";

const fallbackStatus: RuntimeStatus = {
  online: false,
  ready: false,
  health: "unknown",
};

export function RuntimeStatusBadge() {
  const [status, setStatus] = useState<RuntimeStatus>(fallbackStatus);

  useEffect(() => {
    let cancelled = false;

    async function loadStatus() {
      try {
        const response = await fetch("/api/admin/runtime/status", {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("runtime status unavailable");
        const nextStatus = (await response.json()) as RuntimeStatus;
        if (!cancelled) setStatus(nextStatus);
      } catch {
        if (!cancelled) setStatus(fallbackStatus);
      }
    }

    void loadStatus();
    const timer = window.setInterval(loadStatus, 15_000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const view = runtimeStatusView(status);

  return (
    <span className="flex items-center gap-1.5" title={`NullClaw ${view.label}`}>
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          view.tone === "ok" && "bg-green-500",
          view.tone === "warn" && "bg-amber-500",
          view.tone === "error" && "bg-red-500"
        )}
      />
      <span className="text-xs text-muted-foreground">{view.label}</span>
    </span>
  );
}
