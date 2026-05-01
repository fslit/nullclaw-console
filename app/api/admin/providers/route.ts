import { jsonErrorResponse } from "@/lib/api/errors";
import { createProviderSchema } from "@/lib/agui/schemas";
import { getEnv } from "@/lib/env";

/**
 * GET /api/admin/providers - List providers
 * POST /api/admin/providers - Create provider
 *
 * MVP: proxies to NullClaw status + stores in BFF DB.
 * Current implementation: returns mock data for UI development.
 */

interface Provider {
  providerId: string;
  name: string;
  type: string;
  baseUrl: string;
  apiMode: string;
  secretRef: string;
  hasSecret: boolean;
  enabled: boolean;
  health: "ok" | "degraded" | "error" | "unknown";
  lastCheckedAt: string | null;
  createdBy: string;
  updatedBy: string;
}

// In-memory store for MVP (replace with DB)
const providers: Map<string, Provider> = new Map();

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1"));
  const pageSize = Math.min(100, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "20")));
  const status = url.searchParams.get("status");

  let items = Array.from(providers.values());

  if (status === "enabled") {
    items = items.filter((p) => p.enabled);
  } else if (status === "disabled") {
    items = items.filter((p) => !p.enabled);
  }

  const total = items.length;
  const start = (page - 1) * pageSize;
  const paged = items.slice(start, start + pageSize);

  return Response.json({ data: paged, page, pageSize, total });
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonErrorResponse("VALIDATION_ERROR", "Invalid JSON body");
  }

  const parsed = createProviderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonErrorResponse("VALIDATION_ERROR", "Invalid provider data", {
      issues: parsed.error.issues,
    });
  }

  const { name, type, baseUrl, apiMode } = parsed.data;
  const id = `provider_${name.toLowerCase().replace(/\s+/g, "_")}`;

  if (providers.has(id)) {
    return jsonErrorResponse("VALIDATION_ERROR", "Provider already exists");
  }

  // API key is NEVER stored in plain text — goes to secret store
  // For MVP, we just record that a secret exists
  const provider: Provider = {
    providerId: id,
    name,
    type,
    baseUrl,
    apiMode,
    secretRef: `secret_${id}`,
    hasSecret: true,
    enabled: false, // Must test before enabling
    health: "unknown",
    lastCheckedAt: null,
    createdBy: "admin", // TODO: get from session
    updatedBy: "admin",
  };

  providers.set(id, provider);

  // Never return the API key
  return Response.json(provider, { status: 201 });
}
