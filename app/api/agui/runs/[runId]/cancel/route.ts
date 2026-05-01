import { jsonErrorResponse } from "@/lib/api/errors";

/**
 * Cancel a running AG-UI agent run.
 *
 * MVP cancellation is primarily handled by aborting the active AG-UI request;
 * this endpoint acknowledges explicit cancel requests until run/task tracking
 * is backed by persistent BFF state.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ runId: string }> }
): Promise<Response> {
  const { runId } = await params;

  if (!runId) {
    return jsonErrorResponse("VALIDATION_ERROR", "Missing runId");
  }

  return Response.json(
    { message: `Cancel acknowledged for run ${runId}`, status: "accepted" },
    { status: 202 }
  );
}
