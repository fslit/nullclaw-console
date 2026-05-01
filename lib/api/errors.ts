export type ErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "NULLCLAW_OFFLINE"
  | "PROVIDER_UNAVAILABLE"
  | "PROVIDER_AUTH_FAILED"
  | "SKILL_UNAVAILABLE"
  | "TOOL_DENIED"
  | "RUN_TIMEOUT"
  | "INTERNAL_ERROR";

export interface ApiError {
  error: {
    code: ErrorCode;
    message: string;
    details?: Record<string, unknown>;
  };
}

export function apiError(code: ErrorCode, message: string, details?: Record<string, unknown>): ApiError {
  return { error: { code, message, details } };
}

export function httpStatusForCode(code: ErrorCode): number {
  switch (code) {
    case "UNAUTHORIZED":
      return 401;
    case "FORBIDDEN":
      return 403;
    case "NOT_FOUND":
      return 404;
    case "VALIDATION_ERROR":
      return 400;
    case "NULLCLAW_OFFLINE":
    case "PROVIDER_UNAVAILABLE":
    case "PROVIDER_AUTH_FAILED":
    case "SKILL_UNAVAILABLE":
      return 502;
    case "TOOL_DENIED":
      return 403;
    case "RUN_TIMEOUT":
      return 504;
    case "INTERNAL_ERROR":
      return 500;
  }
}

export function jsonErrorResponse(code: ErrorCode, message: string, details?: Record<string, unknown>): Response {
  const status = httpStatusForCode(code);
  return Response.json(apiError(code, message, details), { status });
}
