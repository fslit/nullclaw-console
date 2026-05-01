import { runAgentInputSchema } from "@/lib/agui/schemas";
import { createAgUiEventStream, sseResponse } from "@/lib/agui/emit";
import { AgUiRunMapper } from "@/lib/agui/mapper-a2a";
import { streamA2AMessage } from "@/lib/nullclaw/a2a-client";
import { jsonErrorResponse } from "@/lib/api/errors";
import { randomUUID } from "node:crypto";

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonErrorResponse("VALIDATION_ERROR", "Invalid JSON body");
  }

  const parsed = runAgentInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonErrorResponse(
      "VALIDATION_ERROR",
      "Invalid RunAgentInput",
      { issues: parsed.error.issues }
    );
  }

  const input = parsed.data;
  const threadId = input.threadId;
  const runId = input.runId;
  const messageId = `msg_${runId}`;

  // Extract last user message
  const lastUserMessage = [...input.messages]
    .reverse()
    .find((m) => m.role === "user");

  if (!lastUserMessage) {
    return jsonErrorResponse("VALIDATION_ERROR", "No user message found");
  }

  const userText =
    typeof lastUserMessage.content === "string"
      ? lastUserMessage.content
      : JSON.stringify(lastUserMessage.content);

  const agentId = input.state?.agentId ?? "default";

  const stream = createAgUiEventStream(async (emit) => {
    try {
      const a2aStream = await streamA2AMessage({
        jsonrpc: "2.0",
        id: runId,
        method: "message/stream",
        params: {
          message: {
            messageId: `msg_user_${randomUUID().slice(0, 8)}`,
            role: "user",
            contextId: threadId,
            parts: [{ kind: "text", text: userText }],
          },
        },
      }, request.signal);

      const reader = a2aStream.getReader();
      const mapper = new AgUiRunMapper({ threadId, runId, messageId });

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const agEvents = mapper.mapChunk(value);

          for (const event of agEvents) {
            emit(event);
          }
        }
      } finally {
        reader.releaseLock();
      }

      for (const event of mapper.finish()) {
        emit(event);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        emit({ type: "RUN_CANCELLED", threadId, runId });
        return;
      }

      const message = err instanceof Error ? err.message : "Unknown error";
      const code = message.includes("fetch failed") || message.includes("ECONNREFUSED")
        ? "NULLCLAW_OFFLINE"
        : "INTERNAL_ERROR";

      emit({
        type: "RUN_ERROR",
        error: { code, message, retryable: code === "NULLCLAW_OFFLINE" },
      });
    }
  });

  return sseResponse(stream);
}
