'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Comment } from '@devto/contract';
import { usePostComment, usePreview } from './useComments';
import { cls } from './useReactions';
import { MarkdownToolbar } from '../../../new/MarkdownToolbar';
import { handleFormatShortcut } from '../../../new/formatters';
import { EmojiButton } from '../../../new/EmojiButton';

// dev.to's comment box (Forem comments/_form.html.erb + commentsPage.js). One component, two uses:
// the big box above the comments (parentId null, with your picture) and a reply box under a comment.
type Props = {
  postId: string;
  parentId: string | null; // null = top-level comment, otherwise the comment being answered
  avatarUrl?: string; // top box only (Forem's reply box has no picture)
  loggedIn: boolean;
  onPosted: (comment: Comment) => void;
  onDismiss?: () => void; // reply box only: the Dismiss button closes it
};

export function CommentForm({ postId, parentId, avatarUrl, loggedIn, onPosted, onDismiss }: Props) {
  const router = useRouter();
  const isReply = parentId !== null;
  const [text, setText] = useState('');
  const [initiated, setInitiated] = useState(false); // clicked into once: the box grows to 128px
  const [previewHtml, setPreviewHtml] = useState<string | null>(null); // null = writing, HTML = preview open
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const send = usePostComment(postId, parentId, (comment) => {
    setText(''); // Forem empties the box and closes the preview
    setPreviewHtml(null);
    onPosted(comment);
  });
  const preview = usePreview();

  // Forem focuses a new reply box 30ms after opening it
  useEffect(() => {
    if (!isReply) return;
    const timer = setTimeout(() => textareaRef.current?.focus(), 30);
    return () => clearTimeout(timer); // closed again before the 30ms: don't focus
  }, [isReply]);

  function onFocus() {
    // logged out: dev.to opens its login popup and un-focuses the box; we go to the login page instead
    if (!loggedIn) {
      textareaRef.current?.blur();
      router.push('/login');
      return;
    }
    setInitiated(true);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); // stay on this page: we send it with fetch instead of a page load
    if (text.length > 0 && !send.isPending) send.mutate(text);
  }

  function togglePreview() {
    if (previewHtml !== null) return setPreviewHtml(null); // "Continue editing"
    preview.mutate(text, { onSuccess: (html) => setPreviewHtml(html) });
  }

  function dismiss() {
    if (text.length > 0 && !window.confirm('Your comment will be erased. Are you sure you want to dismiss?')) return;
    onDismiss?.();
  }

  const empty = text.length === 0; // Forem: any character, even a space, turns the buttons on

  return (
    <form
      className={cls(
        'comment-form',
        isReply && 'comment-form--reply',
        initiated && 'comment-form--initiated',
        previewHtml !== null && 'preview-open',
      )}
      onSubmit={onSubmit}
    >
      {avatarUrl && (
        <span className="crayons-avatar comment-form-avatar">
          <img src={avatarUrl} width={32} height={32} alt="pic" className="crayons-avatar__image" />
        </span>
      )}
      <div className="comment-form__inner">
        <div className="comment-form__field">
          {/* dev.to's enhanced comment box wraps the textarea in a div (Forem CommentTextArea), so it is no
              longer a flex item: once initiated it is inline-block, with a small gap under it (see globals.css) */}
          <div className="comment-textarea-wrap">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={onFocus}
            onKeyDown={handleFormatShortcut}
            placeholder={isReply ? 'Reply...' : 'Add to the discussion'}
            aria-label={isReply ? 'Reply to a comment...' : 'Add a comment to the discussion'}
            required
            className="crayons-textfield comment-textarea crayons-textfield--ghost"
          />
          </div>
          {/* Forem adds the Markdown toolbar when you first click into the box (initializeEnhancedCommentTextArea) */}
            {initiated && (
            <MarkdownToolbar
              textareaRef={textareaRef}
              onError={(m) => window.alert(m)}
              variant="comment"
              extraButtons={<EmojiButton textareaRef={textareaRef} />}
            />
          )}
        </div>

        {/* the preview takes the textarea's place (CSS: .preview-open). HTML from our API's cleaner = safe */}
        <div
          className="comment-form__preview text-styles text-styles--secondary"
          dangerouslySetInnerHTML={{ __html: previewHtml ?? '' }}
        />

        <div className="comment-form__buttons">
          <button type="submit" className="crayons-btn" disabled={empty || send.isPending}>
            Submit
          </button>
          <button type="button" className="crayons-btn crayons-btn--secondary" disabled={empty} onClick={togglePreview}>
            {previewHtml !== null ? 'Continue editing' : 'Preview'}
          </button>
          {isReply && (
            <button type="button" className="crayons-btn crayons-btn--ghost comment-form-dismiss" onClick={dismiss}>
              Dismiss
            </button>
          )}
        </div>
      </div>
    </form>
  );
}