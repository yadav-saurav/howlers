import { create } from 'zustand';

/**
 * The free host stops the server after a while without visitors and takes a minute or two to start it again. During
 * that time the web server in front answers 502/503/504 with an HTML page: the request never reached the app, so it
 * is safe to send again. Requests wait and retry instead of failing, and a banner says what is happening.
 */
export const WAKE_STATUSES = new Set([502, 503, 504]);
export const WAKE_LIMIT_MS = 150_000;
const DELAYS_MS = [1500, 2500, 4000, 6000];

export const useServerWaking = create<{ waking: boolean; set: (v: boolean) => void }>((set) => ({
  waking: false,
  set: (waking) => set({ waking }),
}));

/** True when the response came from the gateway while the app was starting, not from the app itself. */
export function isWakingResponse(res: Response, safeToRepeat = true): boolean {
  if (!WAKE_STATUSES.has(res.status)) return false;
  // 504 can mean the app got the request but answered too slowly, so only repeat reads after it.
  if (res.status === 504 && !safeToRepeat) return false;
  const type = res.headers.get('content-type') ?? '';
  return !type.includes('application/json');
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs `attempt` and, while the server is still starting, waits and tries again (up to {@link WAKE_LIMIT_MS}).
 * Returns the first real answer, or the last gateway answer if the server never came up in time.
 */
export async function untilAwake(
  attempt: () => Promise<Response>,
  now: () => number = Date.now,
  safeToRepeat = true,
): Promise<Response> {
  const started = now();
  let tries = 0;
  for (;;) {
    const res = await attempt();
    if (!isWakingResponse(res, safeToRepeat)) {
      if (tries > 0) useServerWaking.getState().set(false);
      return res;
    }
    if (now() - started >= WAKE_LIMIT_MS) {
      useServerWaking.getState().set(false);
      return res;
    }
    useServerWaking.getState().set(true);
    await sleep(DELAYS_MS[Math.min(tries, DELAYS_MS.length - 1)]);
    tries++;
  }
}
