export const WORKFLOW_STAGES = [
  'Booking Confirmed',
  'Puja Started',
  'Puja Completed',
  'Video Available',
];

/**
 * Pure workflow transition function.
 * Enforces strict linear progression:
 * Booking Confirmed -> Puja Started -> Puja Completed -> Video Available
 *
 * @param {string} currentStatus
 * @param {{ videoUrl?: string }} [payload]
 * @returns {{ ok: true, nextStatus: string, videoUrl?: string } | { ok: false, error: string }}
 */
export function advanceWorkflow(currentStatus, payload = {}) {
  const currentIndex = WORKFLOW_STAGES.indexOf(currentStatus);

  if (currentIndex === -1) {
    return {
      ok: false,
      error: `Invalid current status: "${currentStatus}".`,
    };
  }

  if (currentIndex === WORKFLOW_STAGES.length - 1) {
    return {
      ok: false,
      error: `Cannot advance past final status "${currentStatus}".`,
    };
  }

  const nextStatus = WORKFLOW_STAGES[currentIndex + 1];

  if (nextStatus === 'Video Available') {
    const rawUrl = payload?.videoUrl;
    const trimmedUrl = typeof rawUrl === 'string' ? rawUrl.trim() : '';
    if (!trimmedUrl) {
      return {
        ok: false,
        error: 'videoUrl is required when moving to Video Available.',
      };
    }
    return {
      ok: true,
      nextStatus,
      videoUrl: trimmedUrl,
    };
  }

  return {
    ok: true,
    nextStatus,
  };
}
