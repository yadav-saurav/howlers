import * as RD from '@radix-ui/react-dialog';
import { BarChart3, Image as ImageIcon, Link2, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Avatar } from '@/components/ui/Display';
import { useAuth } from '@/features/auth/hooks';
import { QuickComposer, type ComposerMode } from '@/features/posts/components/QuickComposer';
import { cn } from '@/utils/format';

/** Pages with their own full-height screen or that already are the post form, where the bar would get in the way. */
export function showsCreateBar(pathname: string): boolean {
  return !(pathname === '/submit' || /^\/c\/[^/]+\/submit\/?$/.test(pathname) || pathname.startsWith('/messages'));
}

const KINDS = [
  { mode: 'image', label: 'Photos', icon: ImageIcon },
  { mode: 'poll', label: 'Poll', icon: BarChart3 },
  { mode: 'link', label: 'Link', icon: Link2 },
] as const;

const loginToPost = `/login?next=${encodeURIComponent('/home')}`;

/** Phones: a slim "What's happening?" bar above the tab bar; tapping opens a clean full-screen composer, like X. */
export function MobileCreateBar() {
  const { pathname } = useLocation();
  const { user, isAuthed } = useAuth();
  const [open, setOpen] = useState<ComposerMode | null>(null);
  if (!showsCreateBar(pathname)) return null;

  const pill = 'flex h-10 min-w-0 flex-1 items-center rounded-full border border-border bg-surface-2 px-4 text-left text-sm text-muted';
  return (
    <>
      <div
        data-chrome-bottom
        className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-border/70 bg-bg/90 px-3 py-2 backdrop-blur-xl md:hidden"
      >
        <div className="flex items-center gap-2">
          {user && <Avatar src={user.avatarUrl} name={user.username} size="sm" />}
          {isAuthed ? (
            <button type="button" onClick={() => setOpen('text')} className={pill}>What's happening?</button>
          ) : (
            <Link to={loginToPost} className={pill}>What's happening?</Link>
          )}
          {KINDS.map(({ mode, label, icon: Icon }) =>
            isAuthed ? (
              <button key={mode} type="button" onClick={() => setOpen(mode)} aria-label={`New post with ${label.toLowerCase()}`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-accent hover:bg-surface-2">
                <Icon size={19} />
              </button>
            ) : null,
          )}
        </div>
      </div>

      <RD.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <RD.Portal>
          <RD.Content
            // Open with the cursor in the text box (or the link box), not on the close button.
            onOpenAutoFocus={(e) => e.preventDefault()}
            className="fixed inset-0 z-50 overflow-y-auto bg-bg px-4 pb-6 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
            <RD.Title className="sr-only">New post</RD.Title>
            <RD.Description className="sr-only">Write a post. The first line is its title.</RD.Description>
            <div className="mb-3 flex items-center">
              <RD.Close className="inline-flex h-9 w-9 items-center justify-center rounded-full text-text hover:bg-surface-2" aria-label="Close">
                <X size={20} />
              </RD.Close>
              <Link to="/submit" onClick={() => setOpen(null)} className="ml-auto text-xs text-muted hover:text-text">Full editor</Link>
            </div>
            {open && <QuickComposer key={open} initialMode={open} focusOnOpen onPosted={() => setOpen(null)} />}
          </RD.Content>
        </RD.Portal>
      </RD.Root>
    </>
  );
}

/** Larger screens: the composer itself sits at the top of the feed, like X's "What's happening?". */
export function CreatePostCard({ className }: { className?: string }) {
  const { isAuthed } = useAuth();
  return (
    <section aria-label="Create a post" className={cn('hidden rounded-xl border border-border bg-surface p-4 md:block', className)}>
      {isAuthed ? (
        <QuickComposer />
      ) : (
        <Link to={loginToPost} className="flex h-11 items-center rounded-full border border-border bg-surface-2 px-4 text-sm text-muted hover:text-text">
          Log in to share what's happening
        </Link>
      )}
    </section>
  );
}
