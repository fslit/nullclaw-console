import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { runtimeStatusView } from "@/lib/runtime/status";

describe("runtimeStatusView", () => {
  it("shows online when runtime is online and ready", () => {
    assert.deepEqual(
      runtimeStatusView({ online: true, ready: true, health: "ok" }),
      { label: "online", tone: "ok" }
    );
  });

  it("shows degraded when runtime is online but not ready", () => {
    assert.deepEqual(
      runtimeStatusView({ online: true, ready: false, health: "ok" }),
      { label: "degraded", tone: "warn" }
    );
  });

  it("shows offline when runtime is not online", () => {
    assert.deepEqual(
      runtimeStatusView({ online: false, ready: false, health: "error" }),
      { label: "offline", tone: "error" }
    );
  });
});
