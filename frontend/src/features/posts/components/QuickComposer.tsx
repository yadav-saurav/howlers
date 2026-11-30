import { BarChart3, ChevronDown, Image as ImageIcon, Link2, Loader2, Plus, Users, X } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components/ui/Display';
import { EmojiButton, insertAtCaret } from '@/components/ui/EmojiButton';
import { toast } from '@/components/ui/Toast';
import { useAuth } from '@/features/auth/hooks';
import { useMyCommunities } from '@/features/communities/hooks';
import type { MediaUpload } from '@/features/posts/api';
import { useCreatePost, useUploadMedia } from '@/features/posts/hooks';
import { errorMessage } from '@/services/apiError';
import type { PostType } from '@/types/api';
import { cn } from '@/utils/format';

/**
 * A small, X-style way to post: one box, a few icons, Post. The first line becomes the title and the rest the text,
 * so there is no separate title field. The full form (/submit) is still there for tags and rich text.
 */
export type ComposerMode = 'text' | 'image' | 'poll' | 'link';

const MAX_TITLE = 300;
const MAX_IMAGES = 10;
const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif';
const LAST_KEY = 'howlers:last-community';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** "First line\nmore text" → a title and simple paragraphs. A first line over the title limit spills into the text. */
export function splitPost(text: string): { title: string; bodyHtml?: string } {
  const trimmed = text.trim();
  const nl = trimmed.indexOf('\n');
  let title = (nl === -1 ? trimmed : trimmed.slice(0, nl)).trim();
  let rest = nl === -1 ? '' : trimmed.slice(nl + 1);
  if (title.length > MAX_TITLE) {
    rest = `${title.slice(MAX_TITLE)}\n${rest}`;
    title = title.slice(0, MAX_TITLE);
  }
  const paras = rest.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const bodyHtml = paras.length ? paras.map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('') : undefined;
  return { title, bodyHtml };
}

function readLast(): string {
  try {
    return localStorage.getItem(LAST_KEY) ?? '';
  } catch {
    return '';
  }
}
function saveLast(slug: string) {
  try {
    localStorage.setItem(LAST_KEY, slug);
  } catch {
    /* private mode: just don't remember */
  }
}

const iconBtn =
  'inline-flex h-9 w-9 items-center justify-center rounded-full text-accent transition-colors hover:bg-accent/10 disabled:pointer-events-none disabled:opacity-40';

export function QuickComposer({
  initialMode = 'text',
  focusOnOpen,
  onPosted,
  className,
}: {
  initialMode?: ComposerMode;
  /** Put the cursor in the box straight away (the phone composer opens for writing). */
  focusOnOpen?: boolean;
  onPosted?: () => void;
  className?: string;
}) {
  const { user } = useAuth();
  const mine = useMyCommunities();
  const create = useCreatePost();
  const upload = useUploadMedia();
  const [slug, setSlug] = useState(readLast);
  const [text, setText] = useState('');
  const [media, setMedia] = useState<MediaUpload[]>([]);
  const [poll, setPoll] = useState<string[] | null>(initialMode === 'poll' ? ['', ''] : null);
  const [url, setUrl] = useState<string | null>(initialMode === 'link' ? '' : null);
  const [error, setError] = useState<string | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const communities = useMemo(() => mine.data ?? [], [mine.data]);
  // Post to the community used last time, else the first one joined.
  useEffect(() => {
    if (communities.length && !communities.some((c) => c.slug === slug)) setSlug(communities[0].slug);
  }, [communities, slug]);

  // Opened from an icon: go straight to the photo picker, or to the link box.
  useEffect(() => {
    if (initialMode === 'image') files.current?.click();
    if (initialMode === 'link') linkInput.current?.focus();
    else if (focusOnOpen) ta.current?.focus();
  }, [initialMode, focusOnOpen]);

  // The box grows with the text, like X.
  useLayoutEffect(() => {
    const el = ta.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 320)}px`;
  }, [text]);

  if (mine.data && communities.length === 0) {
    return (
      <div className={cn('flex items-center gap-3 text-sm text-muted', className)}>
        <Users size={18} className="shrink-0 text-accent" />
        <span className="flex-1">Posts live in communities. Join one to start posting.</span>
        <Link to="/communities" className="font-semibold text-accent hover:underline">Browse</Link>
      </div>
    );
  }

  const type: PostType = poll ? 'POLL' : url !== null ? 'LINK' : media.length ? 'IMAGE' : 'TEXT';
  const { title, bodyHtml } = splitPost(text);
  const pollOptions = (poll ?? []).map((o) => o.trim()).filter(Boolean);
  const urlOk = url === null || /^https?:\/\/\S+\.\S+/.test(url.trim());
  const ready =
    !!slug && !!title && urlOk && (type !== 'POLL' || pollOptions.length >= 2) && !upload.isPending && !create.isPending;

  const addFiles = (list: FileList | null) => {
    for (const f of Array.from(list ?? []).slice(0, MAX_IMAGES - media.length)) {
      if (f.size > 5 * 1024 * 1024) {
        toast.error(`${f.name} is over 5 MB`);
        continue;
      }
      upload.mutate(f, { onSuccess: (m) => setMedia((cur) => [...cur, m]), onError: (e) => toast.error(errorMessage(e)) });
    }
  };

  const reset = () => {
    setText('');
    setMedia([]);
    setPoll(null);
    setUrl(null);
    setError(null);
  };

  const submit = () => {
    if (!ready) return;
    if (type === 'POLL' && new Set(pollOptions.map((o) => o.toLowerCase())).size !== pollOptions.length) {
      setError('Poll options must be different');
      return;
    }
    setError(null);
    create.mutate(
      {
        communitySlug: slug,
        type,
        title,
        bodyHtml,
        url: type === 'LINK' ? url!.trim() : undefined,
        mediaIds: type === 'IMAGE' ? media.map((m) => m.id) : undefined,
        tags: [],
        poll: type === 'POLL' ? { options: pollOptions, multiple: false, closesAt: new Date(Date.now() + 3 * 86_400_000).toISOString() } : undefined,
      },
      {
        onSuccess: () => {
          saveLast(slug);
          reset();
          toast.success(`Posted to c/${slug}`);
          onPosted?.();
        },
        onError: (e) => setError(errorMessage(e)),
      },
    );
  };

  return (
    <div className={cn('flex gap-3', className)}>
      {user && <Avatar src={user.avatarUrl} name={user.username} className="mt-0.5" />}
      <div className="min-w-0 flex-1">
        <label className="sr-only" htmlFor={inputId}>What's happening?</label>
        <textarea
          id={inputId}
          ref={ta}
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={poll ? 'Ask a question…' : "What's happening?"}
          className="block w-full resize-none bg-transparent py-1.5 text-[19px] leading-7 text-text outline-none placeholder:text-faint"
        />

        {media.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Attached images">
            {media.map((m) => (
              <li key={m.id} className="relative">
                <img src={m.url} alt="" className="h-20 w-20 rounded-xl object-cover" />
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setMedia((cur) => cur.filter((x) => x.id !== m.id))}
                  className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white"
                >
                  <X size={13} />
                </button>
              </li>
            ))}
            {upload.isPending && (
              <li className="flex h-20 w-20 items-center justify-center rounded-xl bg-surface-2"><Loader2 size={18} className="animate-spin text-muted" /></li>
            )}
          </ul>
        )}
        {upload.isPending && media.length === 0 && <p className="mt-2 flex items-center gap-2 text-xs text-muted"><Loader2 size={13} className="animate-spin" /> Uploading…</p>}

        {poll && (
          <div className="mt-2 space-y-2 rounded-xl border border-border p-2.5">
            {poll.map((o, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={o}
                  maxLength={100}
                  onChange={(e) => setPoll((p) => p!.map((x, j) => (j === i ? e.target.value : x)))}
                  placeholder={`Choice ${i + 1}`}
                  aria-label={`Choice ${i + 1}`}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-transparent px-3 text-sm outline-none focus:border-accent"
                />
                {poll.length > 2 && (
                  <button type="button" aria-label={`Remove choice ${i + 1}`} onClick={() => setPoll((p) => p!.filter((_, j) => j !== i))} className="rounded-full p-1 text-muted hover:text-text">
                    <X size={15} />
                  </button>
                )}
              </div>
            ))}
            <div className="flex items-center justify-between text-xs">
              {poll.length < 6 ? (
                <button type="button" onClick={() => setPoll((p) => [...p!, ''])} className="inline-flex items-center gap-1 font-semibold text-accent">
                  <Plus size={13} /> Add choice
                </button>
              ) : <span />}
              <span className="text-faint">Closes in 3 days</span>
            </div>
          </div>
        )}

        {url !== null && (
          <div className="mt-2 flex items-center gap-2">
            <input
              value={url}
              type="url"
              inputMode="url"
              ref={linkInput}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://"
              aria-label="Link"
              className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-transparent px-3 text-sm outline-none focus:border-accent"
            />
            <button type="button" aria-label="Remove link" onClick={() => setUrl(null)} className="rounded-full p-1 text-muted hover:text-text"><X size={15} /></button>
          </div>
        )}

        {/* Where it goes, like X's "Everyone can reply". */}
        <div className="relative mt-2 inline-flex items-center gap-1 rounded-full text-sm font-semibold text-accent">
          <Users size={15} aria-hidden="true" />
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            aria-label="Community"
            className="cursor-pointer appearance-none bg-transparent py-1 pr-5 outline-none"
          >
            {communities.map((c) => <option key={c.slug} value={c.slug}>c/{c.slug}</option>)}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-0" aria-hidden="true" />
        </div>

        {error && <p role="alert" className="mt-1 text-sm text-danger">{error}</p>}

        <div className="mt-2 flex items-center border-t border-border pt-2">
          <input ref={files} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          <button type="button" aria-label="Add photos" title="Photos" className={iconBtn} disabled={!!poll || url !== null || media.length >= MAX_IMAGES} onClick={() => files.current?.click()}>
            <ImageIcon size={19} />
          </button>
          <button type="button" aria-label="Add a poll" title="Poll" className={iconBtn} disabled={media.length > 0 || url !== null} onClick={() => setPoll((p) => (p ? null : ['', '']))} aria-pressed={!!poll}>
            <BarChart3 size={19} />
          </button>
          <button type="button" aria-label="Add a link" title="Link" className={iconBtn} disabled={media.length > 0 || !!poll} onClick={() => setUrl((u) => (u === null ? '' : null))} aria-pressed={url !== null}>
            <Link2 size={19} />
          </button>
          <EmojiButton size={19} className={iconBtn} onPick={(emoji) => setText((t) => insertAtCaret(ta.current, t, emoji))} />
          {text.length > MAX_TITLE - 40 && !text.includes('\n') && (
            <span className={cn('ml-2 text-xs tabular-nums', text.trim().length > MAX_TITLE ? 'text-warning' : 'text-faint')} title="The first line is the title; the rest becomes the text">
              {Math.max(0, MAX_TITLE - text.trim().length)}
            </span>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={!ready}
            className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-bold text-accent-fg transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {create.isPending && <Loader2 size={14} className="animate-spin" />} Post
          </button>
        </div>
      </div>
    </div>
  );
}
