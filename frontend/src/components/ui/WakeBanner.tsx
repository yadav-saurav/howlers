import { Loader2 } from 'lucide-react';
import { useServerWaking } from '@/services/wake';

/** Shown while requests wait for the server to start (see services/wake.ts). */
export function WakeBanner() {
  const waking = useServerWaking((s) => s.waking);
  if (!waking) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 top-3 z-[80] mx-auto flex w-fit max-w-[calc(100vw-24px)] items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm shadow-lg"
    >
      <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
      <span>Waking up Howlers… this can take about a minute. Your request will go through on its own.</span>
    </div>
  );
}
