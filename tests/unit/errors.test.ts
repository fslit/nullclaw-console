import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { apiError, httpStatusForCode, jsonErrorResponse } from "@/lib/api/errors";

describe("apiError", () => {
  it("creates error object with code and message", () => {
    const err = apiError("FORBIDDEN", "No access");
    assert.deepEqual(err, {
      error: { code: "FORBIDDEN", message: "No access", details: undefined },
    });
  });

  it("includes details when provided", () => {
    const err = apiError("VALIDATION_ERROR", "Bad input", { field: "name" });
    assert.deepEqual(err.error.details, { field: "name" });
  });
});

describe("httpStatusForCode", () => {
  it("maps UNAUTHORIZED to 401", () => assert.equal(httpStatusForCode("UNAUTHORIZED"), 401));
  it("maps FORBIDDEN to 403", () => assert.equal(httpStatusForCode("FORBIDDEN"), 403));
  it("maps NOT_FOUND to 404", () => assert.equal(httpStatusForCode("NOT_FOUND"), 404));
  it("maps VALIDATION_ERROR to 400", () => assert.equal(httpStatusForCode("VALIDATION_ERROR"), 400));
  it("maps NULLCLAW_OFFLINE to 502", () => assert.equal(httpStatusForCode("NULLCLAW_OFFLINE"), 502));
  it("maps RUN_TIMEOUT to 504", () => assert.equal(httpStatusForCode("RUN_TIMEOUT"), 504));
  it("maps INTERNAL_ERROR to 500", () => assert.equal(httpStatusForCode("INTERNAL_ERROR"), 500));
});

describe("jsonErrorResponse", () => {
  it("returns Response with correct status", async () => {
    const res = jsonErrorResponse("NOT_FOUND", "Resource not found");
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error.code, "NOT_FOUND");
  });
});
