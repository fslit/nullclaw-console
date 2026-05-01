import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { POST } from "@/app/api/agui/runs/[runId]/cancel/route";

describe("cancel run route", () => {
  it("acknowledges cancel requests", async () => {
    const response = await POST(new Request("http://localhost"), {
      params: Promise.resolve({ runId: "run_1" }),
    });

    assert.equal(response.status, 202);
    const body = await response.json();
    assert.equal(body.status, "accepted");
  });

  it("rejects missing run id", async () => {
    const response = await POST(new Request("http://localhost"), {
      params: Promise.resolve({ runId: "" }),
    });

    assert.equal(response.status, 400);
    const body = await response.json();
    assert.equal(body.error.code, "VALIDATION_ERROR");
  });
});
