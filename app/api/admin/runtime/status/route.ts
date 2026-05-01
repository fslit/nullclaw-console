import { getEnv } from "@/lib/env";

interface RuntimeStatus {
  online: boolean;
  health: "ok" | "degraded" | "error" | "unknown";
  ready: boolean;
  version: string | null;
  uptime: string | null;
  checkedAt: string;
}

export async function GET(): Promise<Response> {
  const env = getEnv();
  const status: RuntimeStatus = {
    online: false,
    health: "unknown",
    ready: false,
    version: null,
    uptime: null,
    checkedAt: new Date().toISOString(),
  };

  try {
    const [healthRes, readyRes] = await Promise.allSettled([
      fetch(`${env.NULLCLAW_BASE_URL}/health`, {
        headers: env.NULLCLAW_BEARER_TOKEN
          ? { Authorization: `Bearer ${env.NULLCLAW_BEARER_TOKEN}` }
          : {},
        signal: AbortSignal.timeout(5000),
      }),
      fetch(`${env.NULLCLAW_BASE_URL}/ready`, {
        headers: env.NULLCLAW_BEARER_TOKEN
          ? { Authorization: `Bearer ${env.NULLCLAW_BEARER_TOKEN}` }
          : {},
        signal: AbortSignal.timeout(5000),
      }),
    ]);

    if (healthRes.status === "fulfilled" && healthRes.value.ok) {
      status.online = true;
      status.health = "ok";
      try {
        const data = await healthRes.value.json();
        status.version = data.version ?? null;
        status.uptime = data.uptime ?? null;
      } catch {
        // Health endpoint may not return JSON
      }
    } else {
      status.health = "error";
    }

    if (readyRes.status === "fulfilled" && readyRes.value.ok) {
      status.ready = true;
    }
  } catch {
    status.health = "error";
  }

  return Response.json(status);
}
