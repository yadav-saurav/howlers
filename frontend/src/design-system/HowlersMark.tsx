/**
 * Howlers brand: a friendly light-blue wolf pup's head with a chat bubble on its ear (see docs/DESIGN_SYSTEM.md).
 * The same drawing lives in public/favicon.svg, which scripts/brand-images.mjs turns into the app icons.
 * `HowlersMark` is the mark (optionally with the wordmark); `HowlersEmblem` adds the lettering below.
 */
export const HOWLERS = {
  name: 'Howlers',
  tagline: 'Find your pack & howl together',
} as const;

/** The pup on a 100×92 grid. Keep in step with the `<g id="mark">` in public/favicon.svg. */
function Pup() {
  return (
    <>
      <path
        d="M50 88 C33 88 19 82 12.5 71.5 L5 68.5 L10.8 64.5 L4.5 59.5 L11.5 57.5 C11.5 50 14 43.5 18.5 38.5 L17 13.5 C16.8 8.5 21 6.6 24.6 9.6 L38 21.4 C42.4 20.2 46.2 19.8 50 19.8 C53.8 19.8 57.6 20.2 62 21.4 L75.4 9.6 C79 6.6 83.2 8.5 83 13.5 L81.5 38.5 C86 43.5 88.5 50 88.5 57.5 L95.5 59.5 L89.2 64.5 L95 68.5 L87.5 71.5 C81 82 67 88 50 88 Z"
        fill="#a4d8f2" stroke="#6fb4dc" strokeWidth="3.4" strokeLinejoin="round"
      />
      <path d="M22 16.5 L33.5 26.5 C29 28.5 25.2 32.2 22.8 36 Z" fill="#e4f5fd" />
      <path d="M16.5 62 C18 53.5 25 49 32.5 50.5 C39.5 52 44.5 57 50 57 C55.5 57 60.5 52 67.5 50.5 C75 49 82 53.5 83.5 62 C82 76 68 84.5 50 84.5 C32 84.5 18 76 16.5 62 Z" fill="#dcf2fc" />
      {/* chat bubble on the right ear */}
      <path
        d="M71.5 17 C74 13.5 78.5 11.6 82.6 12.8 C88.6 14.6 91.6 21 89.4 26.6 C87.4 31.6 81.8 34.2 76.6 32.8 L71.4 37.4 L72.4 31 C68.6 27.6 68.4 21.4 71.5 17 Z"
        fill="#7cc0e8" stroke="#5aa6d4" strokeWidth="1.6" strokeLinejoin="round"
      />
      <g fill="#ffffff"><circle cx="74.8" cy="23.4" r="1.9" /><circle cx="80" cy="23.4" r="1.9" /><circle cx="85.2" cy="23.4" r="1.9" /></g>
      <g fill="#3e6f8e"><circle cx="36" cy="61" r="5" /><circle cx="64" cy="61" r="5" /></g>
      <g fill="#ffffff"><circle cx="37.7" cy="59.2" r="1.7" /><circle cx="65.7" cy="59.2" r="1.7" /></g>
      <path d="M44.6 67.4 C47.8 65.8 52.2 65.8 55.4 67.4 C55.4 70.4 52.8 72.8 50 72.8 C47.2 72.8 44.6 70.4 44.6 67.4 Z" fill="#4a7e9e" />
      <path
        d="M50 72.6 L50 75 M42.8 74.4 C44.6 78.6 48.8 78.6 50 75 C51.2 78.6 55.4 78.6 57.2 74.4"
        fill="none" stroke="#4a7e9e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
      />
    </>
  );
}

/** The pup mark; pass withName for the wordmark beside it. `size` is the mark's height in px. */
export function HowlersMark({ size = 32, withName = false }: { size?: number; withName?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width={Math.round(size * (100 / 92))} height={size} viewBox="0 0 100 92" aria-hidden="true" focusable="false">
        <Pup />
      </svg>
      {withName ? (
        <span className="font-display text-[17px] font-extrabold uppercase tracking-tight text-text">{HOWLERS.name}</span>
      ) : (
        <span className="sr-only">{HOWLERS.name}</span>
      )}
    </span>
  );
}

/** The pup with "HOWLERS" lettered below, for large placements (footer, splash). `size` is the width in px. */
export function HowlersEmblem({ size = 120 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 1.16)} viewBox="0 0 100 116" role="img" aria-label={`${HOWLERS.name} emblem`}>
      <Pup />
      {/* textLength pins the lettering to the drawing's width, so wide display fonts can never clip it. */}
      <text x="50" y="112" textAnchor="middle" textLength="84" lengthAdjust="spacingAndGlyphs"
            fontFamily="Unbounded, 'Arial Black', Arial, sans-serif" fontWeight="800" fontSize="14" fill="#6fb4dc">
        HOWLERS
      </text>
    </svg>
  );
}
