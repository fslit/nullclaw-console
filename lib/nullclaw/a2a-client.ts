import { getEnv } from "@/lib/env";

export interface A2AMessage {
  messageId: string;
  role: "user";
  contextId: string;
  parts: Array<{ kind: "text"; text: string } | { kind: string; [key: string]: unknown }>;
}

export interface A2ARequest {
  jsonrpc: "2.0";
  id: string;
  method: "message/stream";
  params: { message: A2AMessage };
}

export interface A2AChunk {
  data: string;
  event?: string;
}

/**
 * Send a message/stream request to NullClaw A2A endpoint and return
 * a ReadableStream of parsed SSE chunks.
 */
export async function streamA2AMessage(
  request: A2ARequest,
  signal?: AbortSignal
): Promise<ReadableStream<A2AChunk>> {
  const env = getEnv();
  const url = `${env.NULLCLAW_BASE_URL}/a2a`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "text/event-stream",
  };

  if (env.NULLCLAW_BEARER_TOKEN) {
    headers.Authorization = `Bearer ${env.NULLCLAW_BEARER_TOKEN}`;
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`NullClaw A2A error ${response.status}: ${text}`);
  }

  if (!response.body) {
    throw new Error("NullClaw A2A returned empty body");
  }

  return parseSSEStream(response.body);
}

function parseSSEStream(body: ReadableStream<Uint8Array>): ReadableStream<A2AChunk> {
  const decoder = new TextDecoder();
  let buffer = "";

  return new ReadableStream<A2AChunk>({
    async start(controller) {
      const reader = body.getReader();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          let currentEvent: string | undefined;
          let currentData = "";

          for (const line of lines) {
            if (line.startsWith("event:")) {
              currentEvent = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              currentData += line.slice(5).trim();
            } else if (line === "" && currentData) {
              controller.enqueue({ data: currentData, event: currentEvent });
              currentEvent = undefined;
              currentData = "";
            }
          }

          // Flush remaining data if buffer has complete event
          if (currentData && buffer === "") {
            controller.enqueue({ data: currentData, event: currentEvent });
          }
        }
      } catch (err) {
        controller.error(err);
      } finally {
        controller.close();
      }
    },
  });
}
