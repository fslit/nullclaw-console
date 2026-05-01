import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runAgentInputSchema, agUiStateSchema, providerDtoSchema } from "@/lib/agui/schemas";

describe("runAgentInputSchema", () => {
  it("accepts valid input", () => {
    const result = runAgentInputSchema.safeParse({
      threadId: "thread_1",
      runId: "run_1",
      messages: [{ role: "user", content: "hello" }],
    });
    assert.equal(result.success, true);
  });

  it("rejects missing threadId", () => {
    const result = runAgentInputSchema.safeParse({
      runId: "run_1",
      messages: [{ role: "user", content: "hello" }],
    });
    assert.equal(result.success, false);
  });

  it("rejects empty messages", () => {
    const result = runAgentInputSchema.safeParse({
      threadId: "thread_1",
      runId: "run_1",
      messages: [],
    });
    assert.equal(result.success, false);
  });
});

describe("agUiStateSchema", () => {
  it("accepts minimal state", () => {
    const result = agUiStateSchema.safeParse({
      threadId: "t1",
      runId: "r1",
      agentId: "a1",
      modelRouteHint: "balanced",
      skillIds: [],
      toolMode: "policy",
      approvalPolicy: "never",
      runtimeStatus: "online",
    });
    assert.equal(result.success, true);
  });

  it("rejects invalid modelRouteHint", () => {
    const result = agUiStateSchema.safeParse({
      threadId: "t1",
      runId: "r1",
      agentId: "a1",
      modelRouteHint: "invalid",
      skillIds: [],
      toolMode: "policy",
      approvalPolicy: "never",
      runtimeStatus: "online",
    });
    assert.equal(result.success, false);
  });
});
