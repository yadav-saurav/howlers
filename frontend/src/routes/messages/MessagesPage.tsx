import { MessagesSquare } from 'lucide-react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/ui/States';
import { ConversationList } from '@/features/messages/components/ConversationList';
import { Thread } from '@/features/messages/components/Thread';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useVisibleBox } from '@/hooks/useVisibleBox';
import { usePlayer } from '@/store/player';
import { cn } from '@/utils/format';

/** Two panes on desktop (list + thread); one pane at a time on mobile. */
export default function MessagesPage() {
  const { id: raw } = useParams();
  const id = raw ? Number(raw) : null;
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const hasPlayer = usePlayer((s) => s.current != null);
  const { pathname } = useLocation();
  const box = useVisibleBox([hasPlayer, pathname]);
  useDocumentTitle('Messages'); // Thread refines this once the conversation loads

  const setQ = (v: string) =>
    setParams((p) => {
      if (v) p.set('q', v);
      else p.delete('q');
      return p;
    }, { replace: true });

  return (
    // Pinned to exactly the visible area between the top bar and the bottom bars (or the keyboard): no gap below the
    // message box and nothing for the page to scroll, like WhatsApp or X.
    <div
      className="fixed inset-x-0 z-20 md:left-16 md:p-4 xl:left-[272px]"
      style={{ top: box.top, height: box.height }}
    >
     <div className="mx-auto flex h-full w-full max-w-5xl overflow-hidden border-border bg-surface md:rounded-lg md:border">
      <div className={cn('w-full shrink-0 border-border md:w-80 md:border-r', id != null && 'hidden md:block')}>
        <ConversationList activeId={id} q={q} onQueryChange={setQ} />
      </div>
      <div className={cn('min-w-0 flex-1', id == null && 'hidden md:block')}>
        {id != null && Number.isFinite(id) ? (
          <Thread key={id} id={id} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <EmptyState icon={MessagesSquare} title="Your messages" description="Pick a conversation from the list. To start a new one, open someone’s profile and choose Message." mascot="headphones" />
          </div>
        )}
      </div>
     </div>
    </div>
  );
}
