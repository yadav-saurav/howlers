import { afterEach, describe, expect, it, vi } from 'vitest';
import { isWakingResponse, untilAwake, useServerWaking, WAKE_LIMIT_MS } from './wake';

const html = (status: number) => new Response('<html>502 Bad Gateway</html>', { status, headers: { 'content-type': 'text/html' } });
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('waiting for the server to wake up', () => {
  afterEach(() => {
    vi.useRealTimers();
    useServerWaking.getState().set(false);
  });

  it('treats only gateway pages as "still starting"', () => {
    expect(isWakingResponse(html(502))).toBe(true);
    expect(isWakingResponse(html(503))).toBe(true);
    expect(isWakingResponse(json(503, { code: 'X' }))).toBe(false); // a real answer from the app
    expect(isWakingResponse(json(401, {}))).toBe(false);
    expect(isWakingResponse(json(200, {}))).toBe(false);
    expect(isWakingResponse(html(504))).toBe(true);
    expect(isWakingResponse(html(504), false)).toBe(false); // a write may already have happened
  });

  it('retries until the app answers, showing the banner meanwhile', async () => {
    vi.useFakeTimers();
    const answers = [html(502), html(502), json(401, { message: 'Incorrect username or password' })];
    const attempt = vi.fn(async () => answers.shift()!);
    const p = untilAwake(attempt);
    await vi.advanceTimersByTimeAsync(0);
    expect(useServerWaking.getState().waking).toBe(true);
    await vi.advanceTimersByTimeAsync(10_000);
    const res = await p;
    expect(res.status).toBe(401);
    expect(attempt).toHaveBeenCalledTimes(3);
    expect(useServerWaking.getState().waking).toBe(false);
  });

  it('gives up after the time limit and returns the last gateway answer', async () => {
    let t = 0;
    const attempt = vi.fn(async () => html(502));
    vi.useFakeTimers();
    const p = untilAwake(attempt, () => t);
    for (let i = 0; i < 60 && t < WAKE_LIMIT_MS; i++) {
      await vi.advanceTimersByTimeAsync(6000);
      t += 6000;
    }
    t = WAKE_LIMIT_MS + 1;
    await vi.advanceTimersByTimeAsync(6000);
    const res = await p;
    expect(res.status).toBe(502);
    expect(useServerWaking.getState().waking).toBe(false);
  });

  it('passes a normal answer straight through without retrying', async () => {
    const attempt = vi.fn(async () => json(200, { ok: true }));
    const res = await untilAwake(attempt);
    expect(res.status).toBe(200);
    expect(attempt).toHaveBeenCalledTimes(1);
  });
});
