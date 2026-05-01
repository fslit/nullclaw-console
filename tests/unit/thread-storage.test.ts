import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createEmptyThreadState,
  loadThreadState,
  saveThreadState,
  type ThreadStorage,
} from "@/lib/threads/thread-storage";

function memoryStorage(initial?: Record<string, string>): ThreadStorage {
  const values = new Map(Object.entries(initial ?? {}));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
  };
}

describe("thread storage", () => {
  it("creates an empty state with one current thread", () => {
    const state = createEmptyThreadState("thread_1");

    assert.equal(state.currentThreadId, "thread_1");
    assert.equal(state.threads.length, 1);
    assert.equal(state.threads[0]?.messages.length, 0);
  });

  it("loads a saved thread state", () => {
    const storage = memoryStorage();
    const state = createEmptyThreadState("thread_1");
    state.threads[0] = {
      id: "thread_1",
      messages: [{ role: "user", content: [{ type: "text", text: "hello" }] }],
    };

    saveThreadState(storage, state);

    assert.deepEqual(loadThreadState(storage), state);
  });

  it("returns null for invalid stored JSON", () => {
    const storage = memoryStorage({ "nullclaw:threads:v1": "not json" });

    assert.equal(loadThreadState(storage), null);
  });

  it("returns null when the current thread is missing", () => {
    const storage = memoryStorage({
      "nullclaw:threads:v1": JSON.stringify({
        currentThreadId: "thread_missing",
        threads: [{ id: "thread_1", messages: [] }],
      }),
    });

    assert.equal(loadThreadState(storage), null);
  });
});
