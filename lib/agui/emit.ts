import type { AgUiEventType } from "./schemas";

export interface AgUiEvent {
  type: AgUiEventType;
  [key: string]: unknown;
}

/**
 * Create a ReadableStream that emits AG-UI SSE events.
 * Each event is encoded as `data: {json}\n\n`.
 */
export function createAgUiEventStream(
  controller: (emit: (event: AgUiEvent) => void) => Promise<void>
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(streamController) {
      const emit = (event: AgUiEvent) => {
        const line = `data: ${JSON.stringify(event)}\n\n`;
        streamController.enqueue(encoder.encode(line));
      };

      try {
        await controller(emit);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        emit({ type: "RUN_ERROR", error: { code: "INTERNAL_ERROR", message } });
      } finally {
        streamController.close();
      }
    },
  });
}

export function sseResponse(stream: ReadableStream<Uint8Array>): Response {
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
