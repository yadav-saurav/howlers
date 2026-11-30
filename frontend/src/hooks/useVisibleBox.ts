import { useLayoutEffect, useState } from 'react';

/**
 * The part of the screen a full-height page (like chat) can use: below the bars marked `data-chrome-top`, above the
 * bars marked `data-chrome-bottom`, and inside what is actually visible — so it shrinks when the phone keyboard opens
 * and grows back when it closes, the way chat apps do. Measuring beats guessing with `100vh`/`100dvh`, which on phones
 * doesn't match the visible area and leaves gaps or makes the page scroll.
 */
export type VisibleBox = { top: number; height: number };

const MIN_HEIGHT = 200;

export function measureVisibleBox(): VisibleBox {
  const vv = window.visualViewport;
  const viewTop = vv?.offsetTop ?? 0;
  const viewBottom = viewTop + (vv?.height ?? window.innerHeight);
  let top = viewTop;
  document.querySelectorAll<HTMLElement>('[data-chrome-top]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > top) top = r.bottom;
  });
  let bottom = viewBottom;
  document.querySelectorAll<HTMLElement>('[data-chrome-bottom]').forEach((el) => {
    const r = el.getBoundingClientRect();
    // A bar hidden behind the keyboard (below the visible area) takes no room.
    if (r.height > 0 && r.top < bottom) bottom = Math.max(r.top, top);
  });
  return { top: Math.round(top), height: Math.max(MIN_HEIGHT, Math.round(bottom - top)) };
}

/** Live {@link measureVisibleBox}; `deps` should change whenever a top or bottom bar appears or disappears. */
export function useVisibleBox(deps: readonly unknown[]): VisibleBox {
  const [box, setBox] = useState<VisibleBox>(() => (typeof window === 'undefined' ? { top: 0, height: 600 } : measureVisibleBox()));

  useLayoutEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setBox((prev) => {
          const next = measureVisibleBox();
          return next.top === prev.top && next.height === prev.height ? prev : next;
        }),
      );
    };
    setBox(measureVisibleBox());
    const vv = window.visualViewport;
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    ro?.observe(document.body);
    document.querySelectorAll('[data-chrome-top],[data-chrome-bottom]').forEach((el) => ro?.observe(el));
    return () => {
      cancelAnimationFrame(frame);
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass what changes the bars
  }, deps);

  return box;
}

/** True on an open conversation (`/messages/123`), where phones hide the tab bar like chat apps do. */
export function isChatThreadPath(pathname: string): boolean {
  return /^\/messages\/\d+\/?$/.test(pathname);
}
