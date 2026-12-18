'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { browserApi } from '../../lib/browserApi';

const MAX = 256; // dev.to: maxlength="256"

// "What's on your mind?" above the logged-in feed (Forem: articles/_quickie_form.html.erb).
// Its text becomes a published "status" post (a Quickie): title only, no body, no tags.
export function QuickieForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [expanded, setExpanded] = useState(false); // dev.to: 40px tall, 120px once you click in
  const ref = useRef<HTMLTextAreaElement>(null);

  // dev.to's updateTextareaHeight: grow with the text, never below the minimum (40px, or 120px once opened)
  function grow(el: HTMLTextAreaElement) {
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight + 3, parseInt(el.style.minHeight || '40'))}px`;
  }

  // dev.to: open to 4 lines (120px) on focus; close to 40px only when it's empty
  function setSize(el: HTMLTextAreaElement, px: number) {
    el.style.minHeight = `${px}px`;
    el.style.height = `${px}px`;
  }

  const post = useMutation({
    mutationFn: async (title: string) => {
      const res = await browserApi.posts.quickie({ body: { title } });
      if (res.status === 201) return res.body;
      if (res.status === 401 || res.status === 403) throw new Error(res.body.message);
      throw new Error('Could not post: write 1–256 characters.'); // 400
    },
    onSuccess: () => {
      setText('');
      setExpanded(false);
      if (ref.current) {
        setSize(ref.current, 40);
        ref.current.blur();
      }
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // cached feed pages are out of date
      router.refresh(); // re-render the server part (page 1 of the feed) so the Quickie shows up
    },
  });

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (text.trim() && !post.isPending) post.mutate(text);
  }

  return (
    <form id="main-status-form" className="quickie" onSubmit={submit}>
      <div className="quickie-card">
        <textarea
          ref={ref}
          className="quickie-field"
          placeholder="What's on your mind?"
          aria-label="What's on your mind?"
          maxLength={MAX}
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            grow(e.target);
          }}
          onFocus={(e) => {
            if (!expanded) setSize(e.target, 120);
            setExpanded(true);
          }}
          onBlur={(e) => {
            if (text.trim() !== '') return; // only collapse when empty, like dev.to
            setSize(e.target, 40);
            setExpanded(false);
          }}
          onKeyDown={(e) => {
            // Ctrl+Enter (Cmd+Enter on Mac) posts; plain Enter is a new line
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') submit();
          }}
        />
        {/* dev.to's #main-status-form-controls */}
        {expanded && (
          <div className="quickie-controls">
            <div className="quickie-hint">
              <strong>Quickie Posts</strong> show up in the feed but not notifications or your profile —{' '}
              <Link href="/new">Open Full Editor</Link>
            </div>
            <div className="quickie-submit">
              <div className="quickie-count">
                {text.length}/{MAX}
              </div>
              <button
                type="submit"
                className="quickie-btn"
                disabled={post.isPending}
                onMouseDown={(e) => e.preventDefault()} // keep focus, so the box doesn't collapse mid-click
              >
                Post
              </button>
            </div>
          </div>
        )}
        {post.isError && <p className="quickie-error">{post.error.message}</p>}
      </div>
    </form>
  );
}