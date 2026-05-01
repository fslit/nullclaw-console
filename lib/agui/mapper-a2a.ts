import type { A2AChunk } from "@/lib/nullclaw/a2a-client";
import type { AgUiEvent } from "./emit";

export type AgUiRunMapperContext = {
  threadId: string;
  runId: string;
  messageId: string;
};

/**
 * Map an A2A SSE chunk to one or more AG-UI events.
 *
 * A2A task lifecycle:
 *   task created/submitted → RUN_STARTED + STATE_SNAPSHOT
 *   artifact-update text delta → TEXT_MESSAGE_START + TEXT_MESSAGE_CONTENT
 *   status-update working → STATE_DELTA
 *   status-update completed → TEXT_MESSAGE_END + RUN_FINISHED
 *   JSON-RPC error → RUN_ERROR
 */
export function mapA2AToAgUi(
  chunk: A2AChunk,
  ctx: AgUiRunMapperContext
): AgUiEvent[] {
  let parsed: Record<string, unknown>;

  try {
    parsed = JSON.parse(chunk.data);
  } catch {
    return [];
  }

  const events: AgUiEvent[] = [];

  // JSON-RPC error
  if (parsed.error) {
    const err = parsed.error as { code?: number; message?: string };
    events.push({
      type: "RUN_ERROR",
      error: {
        code: "NULLCLAW_OFFLINE",
        message: err.message ?? "Unknown A2A error",
        retryable: false,
      },
    });
    return events;
  }

  const result = parsed.result as Record<string, unknown> | undefined;
  if (!result) return events;

  // Task created → RUN_STARTED
  if (result.kind === "task" && result.status) {
    const status = result.status as Record<string, unknown>;
    if (status.state === "submitted" || status.state === "working") {
      events.push({
        type: "RUN_STARTED",
        threadId: ctx.threadId,
        runId: ctx.runId,
      });
      events.push({
        type: "STATE_SNAPSHOT",
        state: { threadId: ctx.threadId, runId: ctx.runId },
      });
    }
  }

  // Artifact update with text delta
  if (result.kind === "artifact-update") {
    const artifact = result.artifact as Record<string, unknown> | undefined;
    if (artifact?.parts) {
      const parts = artifact.parts as Array<Record<string, unknown>>;
      for (const part of parts) {
        if (part.kind === "text" && typeof part.text === "string") {
          events.push({
            type: "TEXT_MESSAGE_START",
            messageId: ctx.messageId,
            role: "assistant",
          });
          events.push({
            type: "TEXT_MESSAGE_CONTENT",
            messageId: ctx.messageId,
            delta: part.text,
          });
        }
      }
    }
  }

  // Status update
  if (result.kind === "status-update") {
    const status = result.status as Record<string, unknown> | undefined;
    if (status?.state === "completed") {
      events.push({ type: "TEXT_MESSAGE_END", messageId: ctx.messageId });
      events.push({
        type: "RUN_FINISHED",
        threadId: ctx.threadId,
        runId: ctx.runId,
      });
    } else if (status?.state === "failed") {
      events.push({
        type: "RUN_ERROR",
        error: {
          code: "NULLCLAW_OFFLINE",
          message: (status.message as string) ?? "Task failed",
          retryable: true,
        },
      });
    }
  }

  return events;
}

export class AgUiRunMapper {
  private messageStarted = false;
  private messageEnded = false;
  private runFinished = false;

  constructor(private readonly ctx: AgUiRunMapperContext) {}

  mapChunk(chunk: A2AChunk): AgUiEvent[] {
    const events = mapA2AToAgUi(chunk, this.ctx);
    return this.filterLifecycleEvents(events);
  }

  finish(): AgUiEvent[] {
    const events: AgUiEvent[] = [];

    if (this.messageStarted && !this.messageEnded) {
      events.push({ type: "TEXT_MESSAGE_END", messageId: this.ctx.messageId });
      this.messageEnded = true;
    }

    if (!this.runFinished) {
      events.push({
        type: "RUN_FINISHED",
        threadId: this.ctx.threadId,
        runId: this.ctx.runId,
      });
      this.runFinished = true;
    }

    return events;
  }

  private filterLifecycleEvents(events: AgUiEvent[]): AgUiEvent[] {
    const filtered: AgUiEvent[] = [];

    for (const event of events) {
      switch (event.type) {
        case "TEXT_MESSAGE_START":
          if (this.messageStarted) continue;
          this.messageStarted = true;
          filtered.push(event);
          break;
        case "TEXT_MESSAGE_CONTENT":
          filtered.push(event);
          break;
        case "TEXT_MESSAGE_END":
          if (this.messageEnded) continue;
          this.messageEnded = true;
          filtered.push(event);
          break;
        case "RUN_FINISHED":
        case "RUN_CANCELLED":
        case "RUN_ERROR":
          if (this.runFinished) continue;
          this.runFinished = true;
          filtered.push(event);
          break;
        default:
          filtered.push(event);
          break;
      }
    }

    return filtered;
  }
}
