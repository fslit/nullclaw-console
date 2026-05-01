import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { AgUiRunMapper, mapA2AToAgUi } from "@/lib/agui/mapper-a2a";

const ctx = {
  threadId: "thread_1",
  runId: "run_1",
  messageId: "msg_run_1",
};

function chunk(data: unknown) {
  return { data: JSON.stringify({ jsonrpc: "2.0", id: "run_1", result: data }) };
}

describe("mapA2AToAgUi", () => {
  it("maps artifact text updates to assistant text events", () => {
    const events = mapA2AToAgUi(
      chunk({
        kind: "artifact-update",
        artifact: {
          artifactId: "artifact-task-1",
          parts: [{ kind: "text", text: "hello" }],
        },
      }),
      ctx
    );

    assert.deepEqual(events.map((event) => event.type), [
      "TEXT_MESSAGE_START",
      "TEXT_MESSAGE_CONTENT",
    ]);
    assert.equal(events[1]?.delta, "hello");
  });
});

describe("AgUiRunMapper", () => {
  it("emits text start only once for multiple artifact chunks", () => {
    const mapper = new AgUiRunMapper(ctx);

    const first = mapper.mapChunk(
      chunk({
        kind: "artifact-update",
        artifact: { parts: [{ kind: "text", text: "hello" }] },
      })
    );
    const second = mapper.mapChunk(
      chunk({
        kind: "artifact-update",
        artifact: { parts: [{ kind: "text", text: " world" }] },
      })
    );

    assert.deepEqual(first.map((event) => event.type), [
      "TEXT_MESSAGE_START",
      "TEXT_MESSAGE_CONTENT",
    ]);
    assert.deepEqual(second.map((event) => event.type), ["TEXT_MESSAGE_CONTENT"]);
  });

  it("does not duplicate terminal events when upstream completed", () => {
    const mapper = new AgUiRunMapper(ctx);

    mapper.mapChunk(
      chunk({
        kind: "artifact-update",
        artifact: { parts: [{ kind: "text", text: "done" }] },
      })
    );
    const completed = mapper.mapChunk(
      chunk({
        kind: "status-update",
        status: { state: "completed" },
      })
    );
    const fallback = mapper.finish();

    assert.deepEqual(completed.map((event) => event.type), [
      "TEXT_MESSAGE_END",
      "RUN_FINISHED",
    ]);
    assert.deepEqual(fallback, []);
  });

  it("adds terminal events when upstream ends without status update", () => {
    const mapper = new AgUiRunMapper(ctx);

    mapper.mapChunk(
      chunk({
        kind: "artifact-update",
        artifact: { parts: [{ kind: "text", text: "partial" }] },
      })
    );

    assert.deepEqual(mapper.finish().map((event) => event.type), [
      "TEXT_MESSAGE_END",
      "RUN_FINISHED",
    ]);
  });
});
