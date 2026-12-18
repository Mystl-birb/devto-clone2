'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEFAULT_AVATAR } from '../../[slug]/Comments';
import { usePreview, useUpdateComment } from '../../[slug]/useComments';
import { cls } from '../../[slug]/useReactions';
import { MarkdownToolbar } from '../../../../new/MarkdownToolbar';
import { handleFormatShortcut } from '../../../../new/formatters';
import { EmojiButton } from '../../../../new/EmojiButton';

// The edit page's form: the same comment form (Forem renders comments/_form here too), filled in,
// with a Dismiss link back to the comment.
type Props = {
  commentId: string;
  initialMarkdown: string;
  avatarUrl: string | null;
  backHref: string; // "/user/post#comment-xyz"
};

export function EditCommentForm({ commentId, initialMarkdown, avatarUrl, backHref }: Props) {
  const router = useRouter();
  const [text, setText] = useState(initialMarkdown);
  const [initiated, setInitiated] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const save = useUpdateComment(commentId);
  const preview = usePreview();

  // Forem's edit page focuses the box 50ms after loading
  useEffect(() => {
    const timer = setTimeout(() => textareaRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (text.length === 0 || save.isPending) return;
    // saved: back to the post, scrolled to this comment
    save.mutate(text, { onSuccess: ({ postPath, code }) => router.push(`${postPath}#comment-${code}`) });
  }

  function togglePreview() {
    if (previewHtml !== null) return setPreviewHtml(null);
    preview.mutate(text, { onSuccess: (html) => setPreviewHtml(html) });
  }

  const empty = text.length === 0;

  return (
    <form
      className={cls('comment-form', initiated && 'comment-form--initiated', previewHtml !== null && 'preview-open')}
      onSubmit={onSubmit}
    >
      <span className="crayons-avatar comment-form-avatar">
        <img src={avatarUrl ?? DEFAULT_AVATAR} width={32} height={32} alt="pic" className="crayons-avatar__image" />
      </span>
      <div className="comment-form__inner">
        <div className="comment-form__field">
          {/* dev.to's enhanced comment box wraps the textarea in a div (Forem CommentTextArea), so it is no
              longer a flex item: once initiated it is inline-block, with a small gap under it (see globals.css) */}
          <div className="comment-textarea-wrap">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setInitiated(true)}
            onKeyDown={handleFormatShortcut}
            placeholder="Add to the discussion"
            aria-label="Add a comment to the discussion"
            required
            className="crayons-textfield comment-textarea crayons-textfield--ghost"
          />
          </div>
            {initiated && (
            <MarkdownToolbar
              textareaRef={textareaRef}
              onError={(m) => window.alert(m)}
              variant="comment"
              extraButtons={<EmojiButton textareaRef={textareaRef} />}
            />
          )}
        </div>
        <div
          className="comment-form__preview text-styles text-styles--secondary"
          dangerouslySetInnerHTML={{ __html: previewHtml ?? '' }}
        />
        <div className="comment-form__buttons">
          <button type="submit" className="crayons-btn" disabled={empty || save.isPending}>
            Submit
          </button>
          <button type="button" className="crayons-btn crayons-btn--secondary" disabled={empty} onClick={togglePreview}>
            {previewHtml !== null ? 'Continue editing' : 'Preview'}
          </button>
          <Link href={backHref} className="crayons-btn crayons-btn--ghost">
            Dismiss
          </Link>
        </div>
      </div>
    </form>
  );
}