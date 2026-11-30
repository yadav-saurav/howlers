import { BarChart3, Image as ImageIcon, Link2 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Avatar } from '@/components/ui/Display';
import { useAuth } from '@/features/auth/hooks';
import { cn } from '@/utils/format';

/** Where a post starts: the form, opened on the chosen kind of post. Signed-out people log in first. */
function createLink(isAuthed: boolean, type?: 'image' | 'link' | 'poll'): string {
  const to = type ? `/submit?type=${type}` : '/submit';
  return isAuthed ? to : `/login?next=${encodeURIComponent(to)}`;
}

/** Pages with their own full-height screen or that already are the post form, where the bar would get in the way. */
export function showsCreateBar(pathname: string): boolean {
  return !(pathname === '/submit' || /^\/c\/[^/]+\/submit\/?$/.test(pathname) || pathname.startsWith('/messages'));
}

const KINDS = [
  { type: 'image', label: 'Image', icon: ImageIcon },
  { type: 'link', label: 'Link', icon: Link2 },
  { type: 'poll', label: 'Poll', icon: BarChart3 },
] as const;

function usePrompt() {
  const { user, isAuthed } = useAuth();
  const name = user ? (user.displayName || user.username) : null;
  return { user, isAuthed, prompt: name ? `What's on your mind, ${name.split(' ')[0]}?` : "What's on your mind?" };
}

/** Phones: the create box sits just above the tab bar (Home, Explore, Inbox, You), on every page that shows the tab bar. */
export function MobileCreateBar() {
  const { pathname } = useLocation();
  const { user, isAuthed, prompt } = usePrompt();
  if (!showsCreateBar(pathname)) return null;
  return (
    <div
      data-chrome-bottom
      className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-border/70 bg-bg/90 px-3 py-2 backdrop-blur-xl md:hidden"
    >
      <div className="flex items-center gap-2">
        {user && <Avatar src={user.avatarUrl} name={user.username} size="sm" />}
        <Link
          to={createLink(isAuthed)}
          className="flex h-10 min-w-0 flex-1 items-center truncate rounded-full border border-border bg-surface-2 px-4 text-sm text-muted transition-colors hover:text-text"
        >
          <span className="truncate">{prompt}</span>
        </Link>
        {KINDS.map(({ type, label, icon: Icon }) => (
          <Link
            key={type}
            to={createLink(isAuthed, type)}
            aria-label={`Create ${label.toLowerCase()} post`}
            title={label}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent transition-colors hover:bg-surface-2"
          >
            <Icon size={19} />
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Larger screens: the same create box as a card at the top of the feed. */
export function CreatePostCard({ className }: { className?: string }) {
  const { user, isAuthed, prompt } = usePrompt();
  return (
    <section aria-label="Create a post" className={cn('hidden rounded-xl border border-border bg-surface p-3 md:block', className)}>
      <div className="flex items-center gap-3">
        {user && <Avatar src={user.avatarUrl} name={user.username} />}
        <Link
          to={createLink(isAuthed)}
          className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-border bg-surface-2 px-4 text-sm text-muted transition-colors hover:border-accent/50 hover:text-text"
        >
          <span className="truncate">{prompt}</span>
        </Link>
      </div>
      <div className="mt-2.5 flex items-center gap-1 pl-[52px]">
        {KINDS.map(({ type, label, icon: Icon }) => (
          <Link
            key={type}
            to={createLink(isAuthed, type)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-text"
          >
            <Icon size={15} className="text-accent" /> {label}
          </Link>
        ))}
        <Link
          to={createLink(isAuthed)}
          className="ml-auto inline-flex h-8 items-center rounded-full bg-accent px-4 text-sm font-semibold text-accent-fg transition-opacity hover:opacity-90"
        >
          Post
        </Link>
      </div>
    </section>
  );
}
