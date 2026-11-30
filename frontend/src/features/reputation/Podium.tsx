import { ArrowBigUp } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router-dom';
import { sizedUrl } from '@/utils/images';
import { cn } from '@/utils/format';

/**
 * The top three of a leaderboard as crowned medals: gold in the middle, silver left, bronze right. Each medal shows
 * the member's own picture (or the community's icon), so the badge belongs to that person or pack.
 */
type Metal = { hi: string; mid: string; lo: string; pill: string; pillText: string; text: string; glow: string };

export const METALS: Record<1 | 2 | 3, Metal> = {
  1: { hi: '#fff1a8', mid: '#f5c542', lo: '#b07a10', pill: '#5c3f0b', pillText: '#ffe7a3', text: '#f5c542', glow: 'rgb(245 197 66 / 0.35)' },
  2: { hi: '#ffffff', mid: '#c6ccd6', lo: '#78818f', pill: '#353a44', pillText: '#eef1f6', text: '#c6ccd6', glow: 'rgb(198 204 214 / 0.18)' },
  3: { hi: '#ffd2ae', mid: '#d98c4f', lo: '#86461c', pill: '#52290f', pillText: '#ffd6b8', text: '#e39a62', glow: 'rgb(217 140 79 / 0.2)' },
};

const ORDINAL = { 1: '1st', 2: '2nd', 3: '3rd' } as const;

/** Leaves along an arc on one side of the ring (side −1 = left, 1 = right). */
function laurel(side: -1 | 1) {
  // Angles on a circle around the ring (y points down): the left branch climbs from lower-left (130°) to upper-left
  // (225°); the right branch is its mirror. Each leaf lies along the circle and shrinks towards the tip.
  const leaves = [];
  for (let i = 0; i < 7; i++) {
    const left = 130 + i * 15;
    const deg = side === -1 ? left : 180 - left;
    const a = (deg * Math.PI) / 180;
    leaves.push({ x: 100 + Math.cos(a) * 80, y: 108 + Math.sin(a) * 80, tilt: deg + side * 18, s: 1 - i * 0.06 });
  }
  return leaves;
}

export function Medal({ rank, image, name, size }: { rank: 1 | 2 | 3; image?: string | null; name: string; size: number }) {
  const m = METALS[rank];
  const id = `md-${useId().replace(/:/g, '')}`;
  const initial = name.replace(/^[cu]\//, '').charAt(0).toUpperCase();
  return (
    <svg width={size} height={size * 1.05} viewBox="0 0 200 210" aria-hidden="true" className="overflow-visible">
      <defs>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={m.hi} />
          <stop offset=".45" stopColor={m.mid} />
          <stop offset="1" stopColor={m.lo} />
        </linearGradient>
        <radialGradient id={`${id}-d`} cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#1d2850" />
          <stop offset="1" stopColor="#0a1024" />
        </radialGradient>
        <clipPath id={`${id}-c`}><circle cx="100" cy="108" r="52" /></clipPath>
      </defs>

      {/* laurels */}
      {([-1, 1] as const).map((side) =>
        laurel(side).map((l, i) => (
          <ellipse
            key={`${side}-${i}`}
            cx={l.x}
            cy={l.y}
            rx={7 * l.s}
            ry={15 * l.s}
            transform={`rotate(${l.tilt} ${l.x} ${l.y})`}
            fill={`url(#${id}-m)`}
            stroke={m.lo}
            strokeWidth="1"
          />
        )),
      )}

      {/* ring and the picture inside it */}
      <circle cx="100" cy="108" r="62" fill={`url(#${id}-d)`} stroke={`url(#${id}-m)`} strokeWidth="11" />
      <circle cx="100" cy="108" r="56.5" fill="none" stroke={m.lo} strokeOpacity=".6" strokeWidth="1.5" />
      {image ? (
        <image href={sizedUrl(image, 320)} x="48" y="56" width="104" height="104" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-c)`} />
      ) : (
        <text x="100" y="126" textAnchor="middle" fontSize="52" fontWeight="800" fill={m.hi} fontFamily="Inter, system-ui, sans-serif">{initial}</text>
      )}

      {/* crown */}
      <path d="M70 52 L74 24 L88 38 L100 16 L112 38 L126 24 L130 52 Z" fill={`url(#${id}-m)`} stroke={m.lo} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="69" y="48" width="62" height="8" rx="3" fill={`url(#${id}-m)`} stroke={m.lo} strokeWidth="1.5" />
      <g fill={m.hi} stroke={m.lo} strokeWidth="1.2">
        <circle cx="74" cy="22" r="4" /><circle cx="100" cy="14" r="4.5" /><circle cx="126" cy="22" r="4" />
      </g>

      {/* rank pill */}
      <rect x="60" y="156" width="80" height="34" rx="17" fill={m.pill} stroke={`url(#${id}-m)`} strokeWidth="4" />
      <text x="100" y="181" textAnchor="middle" fontSize="22" fontWeight="800" fill={m.pillText} fontFamily="Inter, system-ui, sans-serif">{ORDINAL[rank]}</text>

      {/* sparkles for first place */}
      {rank === 1 && (
        <g fill={m.hi}>
          {[[22, 60, 1], [180, 58, 0.8], [14, 150, 0.7], [188, 148, 0.9]].map(([x, y, s], i) => (
            <path key={i} d={`M${x} ${y - 7 * s} L${x + 2 * s} ${y - 2 * s} L${x + 7 * s} ${y} L${x + 2 * s} ${y + 2 * s} L${x} ${y + 7 * s} L${x - 2 * s} ${y + 2 * s} L${x - 7 * s} ${y} L${x - 2 * s} ${y - 2 * s} Z`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export type PodiumItem = { key: string | number; rank: number; name: string; href: string; image?: string | null; points: number };

/** Silver · Gold · Bronze across the top; first place is bigger and glows. */
export function Podium({ items, label }: { items: PodiumItem[]; label: string }) {
  const top = items.filter((i) => i.rank >= 1 && i.rank <= 3);
  if (top.length === 0) return null;
  const order = [2, 1, 3].map((r) => top.find((t) => t.rank === r)).filter(Boolean) as PodiumItem[];
  return (
    <ol aria-label={label} className="flex items-end justify-center gap-1 px-2 pb-2 pt-4 sm:gap-6">
      {order.map((it) => {
        const rank = it.rank as 1 | 2 | 3;
        const m = METALS[rank];
        const first = rank === 1;
        return (
          <li key={it.key} className={cn('flex min-w-0 flex-1 flex-col items-center text-center sm:flex-none', first ? 'order-2 sm:w-48' : rank === 2 ? 'order-1 sm:w-40' : 'order-3 sm:w-40')}>
            <Link to={it.href} aria-label={`${ORDINAL[rank]}: ${it.name}, ${it.points} points`} className="group flex w-full flex-col items-center">
              <span className="relative block transition-transform group-hover:-translate-y-0.5" style={{ filter: `drop-shadow(0 0 ${first ? 22 : 12}px ${m.glow})` }}>
                <Medal rank={rank} image={it.image} name={it.name} size={first ? 132 : 108} />
              </span>
              <span className={cn('mt-1 block w-full truncate font-semibold text-text group-hover:underline', first ? 'text-[15px]' : 'text-sm')}>{it.name}</span>
            </Link>
            <span className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold tabular-nums" style={{ color: m.text }}>
              <ArrowBigUp size={16} fill="currentColor" aria-hidden="true" /> {it.points.toLocaleString()} points
            </span>
          </li>
        );
      })}
    </ol>
  );
}
