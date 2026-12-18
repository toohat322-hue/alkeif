// Never read guest details or invoke the archived mail handlers.
export function rejectSubmission() {
  return new Response(null, { status: 403, headers: { "Cache-Control": "no-store" } });
}
