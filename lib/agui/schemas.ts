import { z } from "zod";

// --- AG-UI State ---

export const modelRouteHintSchema = z.enum([
  "fast",
  "balanced",
  "deep",
  "reasoning",
  "vision",
  "coding",
  "fallback",
]);

export const toolModeSchema = z.enum(["off", "policy", "auto", "approval_required"]);

export const approvalPolicySchema = z.enum(["never", "medium_and_above", "always"]);

export const runtimeStatusSchema = z.enum(["unknown", "online", "degraded", "offline"]);

export const tokenUsageSchema = z.object({
  promptTokens: z.number(),
  completionTokens: z.number(),
  totalTokens: z.number(),
});

export const costEstimateSchema = z.object({
  amount: z.number(),
  currency: z.literal("USD"),
  isFinal: z.boolean(),
});

export const latencySchema = z.object({
  startedAt: z.string(),
  firstTokenMs: z.number().optional(),
  totalMs: z.number().optional(),
});

export const errorInfoSchema = z.object({
  code: z.string(),
  message: z.string(),
  retryable: z.boolean(),
});

export const agUiStateSchema = z.object({
  threadId: z.string(),
  runId: z.string(),
  agentId: z.string(),
  providerId: z.string().optional(),
  modelId: z.string().optional(),
  modelRouteHint: modelRouteHintSchema,
  skillIds: z.array(z.string()),
  toolMode: toolModeSchema,
  approvalPolicy: approvalPolicySchema,
  runtimeStatus: runtimeStatusSchema,
  tokenUsage: tokenUsageSchema.optional(),
  costEstimate: costEstimateSchema.optional(),
  latency: latencySchema.optional(),
  error: errorInfoSchema.optional(),
});

export type AgUiState = z.infer<typeof agUiStateSchema>;

// --- AG-UI Run Input ---

export const runAgentInputSchema = z.object({
  threadId: z.string(),
  runId: z.string(),
  messages: z
    .array(
      z.object({
        id: z.string().optional(),
        role: z.enum(["user", "assistant", "system", "tool"]),
        content: z.union([z.string(), z.array(z.record(z.unknown()))]),
      })
    )
    .min(1),
  state: agUiStateSchema.partial().optional(),
});

export type RunAgentInput = z.infer<typeof runAgentInputSchema>;

// --- AG-UI Event Types ---

export const agUiEventTypeSchema = z.enum([
  "RUN_STARTED",
  "RUN_FINISHED",
  "RUN_ERROR",
  "RUN_CANCELLED",
  "TEXT_MESSAGE_START",
  "TEXT_MESSAGE_CONTENT",
  "TEXT_MESSAGE_END",
  "TOOL_CALL_START",
  "TOOL_CALL_ARGS",
  "TOOL_CALL_END",
  "TOOL_CALL_RESULT",
  "STATE_SNAPSHOT",
  "STATE_DELTA",
  "CUSTOM",
]);

export type AgUiEventType = z.infer<typeof agUiEventTypeSchema>;

// --- Admin DTOs ---

export const providerDtoSchema = z.object({
  providerId: z.string(),
  name: z.string(),
  type: z.string(),
  baseUrl: z.string(),
  apiMode: z.string(),
  secretRef: z.string(),
  hasSecret: z.boolean(),
  enabled: z.boolean(),
  health: z.enum(["ok", "degraded", "error", "unknown"]),
  lastCheckedAt: z.string().nullable(),
  createdBy: z.string(),
  updatedBy: z.string(),
});

export const createProviderSchema = z.object({
  name: z.string().min(1),
  type: z.string().min(1),
  baseUrl: z.string().url(),
  apiMode: z.string().min(1),
  apiKey: z.string().min(1),
});

export const toolPolicySchema = z.object({
  toolName: z.string(),
  enabled: z.boolean(),
  scope: z.string(),
  riskLevel: z.enum(["low", "medium", "high", "critical"]),
  approvalMode: z.enum(["never", "medium_and_above", "always"]),
  allowedPaths: z.array(z.string()),
  allowedCommands: z.array(z.string()),
  allowedDomains: z.array(z.string()),
  sandbox: z.enum(["none", "optional", "required"]),
  timeoutMs: z.number(),
  resultSizeLimitBytes: z.number(),
  auditDetail: z.boolean(),
});
