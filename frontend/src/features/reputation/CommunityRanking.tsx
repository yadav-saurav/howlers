import { ArrowBigUp, FileText, MessageSquare, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components/ui/Display';
import { cn } from '@/utils/format';
import { Medal, METALS } from './Podium';

export type CommunityRow = {
  id: number;
  rank: number;
  slug: string;
  iconUrl: string | null;
  points: number;
  activeMembers: number;
  posts: number;
  comments: number;
};

const plural = (n: number, one: string) => `${n.toLocaleString()} ${n === 1 ? one : `${one}s`}`;

function Stats({ c }: { c: CommunityRow }) {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
      <span className="inline-flex items-center gap-1"><UsersRound size={12} aria-hidden="true" /> {plural(c.activeMembers, 'active member')}</span>
      <span className="inline-flex items-center gap-1"><FileText size={12} aria-hidden="true" /> {plural(c.posts, 'post')}</span>
      <span className="inline-flex items-center gap-1"><MessageSquare size={12} aria-hidden="true" /> {plural(c.comments, 'comment')}</span>
    </p>
  );
}

/**
 * Communities ranked top to bottom: the top three as tall medal cards in gold, silver and bronze, everyone else as
 * slim numbered rows. Reads like a trophy shelf rather than a table.
 */
export function CommunityRanking({ rows, label }: { rows: CommunityRow[]; label: string }) {
  return (
    <ol aria-label={label} className="space-y-2.5 p-3 sm:p-4">
      {rows.map((c) => {
        const medal = c.rank <= 3 ? (c.rank as 1 | 2 | 3) : null;
        if (medal) {
          const m = METALS[medal];
          return (
            <li key={c.id}>
              <Link
                to={`/c/${c.slug}`}
                aria-label={`Rank ${c.rank}: c/${c.slug}, ${c.points} points`}
                className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 pr-4 transition-transform hover:-translate-y-0.5 sm:gap-4"
                style={{
                  borderColor: `${m.mid}66`,
                  background: `linear-gradient(100deg, ${m.glow} 0%, transparent 55%), rgb(var(--surface))`,
                  boxShadow: medal === 1 ? `0 0 28px ${m.glow}` : undefined,
                }}
              >
                <span className="shrink-0" style={{ filter: `drop-shadow(0 0 10px ${m.glow})` }}>
                  <Medal rank={medal} image={c.iconUrl} name={c.slug} size={medal === 1 ? 92 : 80} />
                </span>
                <div className="min-w-0 flex-1">
                  <span className={cn('block truncate font-bold text-text group-hover:underline', medal === 1 ? 'text-lg' : 'text-base')}>c/{c.slug}</span>
                  <Stats c={c} />
                </div>
                <span className="shrink-0 text-right">
                  <span className="flex items-center justify-end gap-0.5 text-2xl font-extrabold tabular-nums" style={{ color: m.text }}>
                    <ArrowBigUp size={20} fill="currentColor" aria-hidden="true" />
                    {c.points.toLocaleString()}
                  </span>
                  <span className="block text-[11px] uppercase tracking-wide text-muted">points</span>
                </span>
              </Link>
            </li>
          );
        }
        return (
          <li key={c.id}>
            <Link
              to={`/c/${c.slug}`}
              aria-label={`Rank ${c.rank}: c/${c.slug}, ${c.points} points`}
              className="group flex items-center gap-3 rounded-xl border border-border bg-surface-2/40 px-3 py-2.5 transition-colors hover:border-accent/40"
            >
              <span className="w-7 shrink-0 text-center text-sm font-bold tabular-nums text-muted">#{c.rank}</span>
              <Avatar src={c.iconUrl} name={c.slug} size="md" />
              <div className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-text group-hover:underline">c/{c.slug}</span>
                <Stats c={c} />
              </div>
              <span className="shrink-0 text-right">
                <span className="block text-lg font-bold tabular-nums text-accent">{c.points.toLocaleString()}</span>
                <span className="block text-[11px] text-muted">points</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
