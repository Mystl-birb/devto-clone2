'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Comment } from '@devto/contract';
import { CommentForm } from './CommentForm';
import { useCommentsCount } from './useComments';

// dev.to's comment section (Forem: articles/_full_comment_area, comments/_comment, _comment_header, _comment_footer).
// A client component since 15b: it remembers the comments you just wrote (useState) and shows them without a
// reload, like Forem's commentsPage.js. Collapsing still uses the browser's own <details>.

// dev.to's comment section (Forem: articles/_full_comment_area, comments/_comment, _comment_header, _comment_footer).
// A server component: no 'use client', it's plain HTML. Collapsing uses the browser's own <details>, no JavaScript.
// Writing comments, Like, Reply and the "..." menu come in the next lessons: those buttons do nothing yet.

const COLLAPSE_ICON = (
  <svg className="crayons-icon expanded" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 10.677L8 6.935 9 6l3 2.807L15 6l1 .935-4 3.742zm0 4.517L9 18l-1-.935 4-3.742 4 3.742-1 .934-3-2.805z" />
  </svg>
);
const EXPAND_ICON = (
  <svg className="crayons-icon collapsed" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 18l-4-3.771 1-.943 3 2.829 3-2.829 1 .943L12 18zm0-10.115l-3 2.829-1-.943L12 6l4 3.771-1 .942-3-2.828z" />
  </svg>
);
const MORE_ICON = (
  <svg className="crayons-icon pointer-events-none" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" clipRule="evenodd" d="M8.25 12a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5.25 0a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm3.75 1.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
  </svg>
);
const HEART_ICON = (
  <svg className="crayons-icon reaction-icon not-reacted" xmlns="http://www.w3.org/2000/svg" width="24" height="24" aria-hidden="true">
    <path d="M18.884 12.595l.01.011L12 19.5l-6.894-6.894.01-.01A4.875 4.875 0 0112 5.73a4.875 4.875 0 016.884 6.865zM6.431 7.037a3.375 3.375 0 000 4.773L12 17.38l5.569-5.569a3.375 3.375 0 10-4.773-4.773L9.613 10.22l-1.06-1.062 2.371-2.372a3.375 3.375 0 00-4.492.25v.001z" />
  </svg>
);
const REPLY_ICON = (
  <svg className="crayons-icon reaction-icon not-reacted" xmlns="http://www.w3.org/2000/svg" width="24" height="24" aria-hidden="true">
    <path d="M10.5 5h3a6 6 0 110 12v2.625c-3.75-1.5-9-3.75-9-8.625a6 6 0 016-6zM12 15.5h1.5a4.501 4.501 0 001.722-8.657A4.5 4.5 0 0013.5 6.5h-3A4.5 4.5 0 006 11c0 2.707 1.846 4.475 6 6.36V15.5z" />
  </svg>
);
const THREAD_ICON = (
  <svg className="crayons-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M17 13l-5 6-5-6h3.125c0-3.314 2.798-6 6.25-6 .17 0 .34.006.506.02-1.787.904-3.006 2.705-3.006 4.78V13H17z" />
  </svg>
);
const MEDAL_ICON = (
  <svg className="crayons-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 8.25a6 6 0 110 12 6 6 0 010-12zm0 2.625l-.992 2.01-2.218.322 1.605 1.564-.379 2.21L12 15.937l1.984 1.043-.379-2.209 1.605-1.564-2.218-.323L12 10.875zm.75-6.376l3.75.001v2.25l-1.022.854a7.45 7.45 0 00-2.728-.817V4.5zm-1.5 0v2.288a7.451 7.451 0 00-2.727.816L7.5 6.75V4.5h3.75z" />
  </svg>
);

// dev.to's pictures: Sloan for deleted comments, the grey default avatar in the comment box when logged out
const SLOAN =
  'https://media2.dev.to/dynamic/image/width=32,height=32,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fi%2Fy5767q6brm62skiyywvc.png';
const DEFAULT_AVATAR =
  'https://media2.dev.to/dynamic/image/width=256,height=,fit=scale-down,gravity=auto,format=auto/https%3A%2F%2Fdev-to-uploads.s3.amazonaws.com%2Fuploads%2Farticles%2F8j7kvp660rqzt99zui8e.png';

// The flat list (already in display order) -> a tree. Each reply goes under its parent, keeping the order.
type Node = { comment: Comment; replies: Node[] };
function buildTree(list: Comment[]) {
  const nodes = new Map(list.map((c) => [c.id, { comment: c, replies: [] as Node[] }]));
  const roots: Node[] = [];
  for (const c of list) {
    const parent = c.parentId ? nodes.get(c.parentId) : undefined;
    (parent ? parent.replies : roots).push(nodes.get(c.id)!);
  }
  return roots;
}

// how many comments are inside this one (its replies, their replies...)
const countBelow = (node: Node): number => node.replies.reduce((n, r) => n + 1 + countBelow(r), 0);

// Forem: "Dec 17" this year, "Dec 17 '25" otherwise. In UTC: this now runs on the server AND in the browser,
// and both must print the same day (Railway's server is UTC, your browser isn't) or React complains.
function commentDate(iso: string) {
  const d = new Date(iso);
  const day = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const year = d.getUTCFullYear();
  return year === new Date().getUTCFullYear() ? day : `${day} '${String(year).slice(2)}`;
}

const cls = (...names: (string | false)[]) => names.filter(Boolean).join(' ');

type Ctx = { postId: string; postUrl: string; postAuthor: string; loggedIn: boolean };

function CommentNode({ node, depth, ctx }: { node: Node; depth: number; ctx: Ctx }) {
  const { comment } = node;
  const { author } = comment;
  const router = useRouter();
  const [replying, setReplying] = useState(false); // is the reply box open under this comment?
  const [posted, setPosted] = useState<Comment[]>([]); // replies you just wrote here, newest first
  // Forem puts a new reply right under its parent, above the older replies
  const replies: Node[] = [...posted.map((c) => ({ comment: c, replies: [] })), ...node.replies];
  const name = author?.name ?? 'Comment deleted';
  const link = `${ctx.postUrl}#comment-${comment.code}`;
  const below = replies.reduce((n, r) => n + 1 + countBelow(r), 0);

  // logged out: dev.to opens its login popup; we go to the login page (like the reactions)
  function openReply() {
    if (!ctx.loggedIn) {
      router.push('/login');
      return;
    }
    setReplying(true);
  }
  const place = depth === 0 ? 'root' : 'child';
  // the avatar: bigger (32px) for top-level comments from 768px; Sloan when deleted
  const avatarClass = cls('shrink-0 crayons-avatar comment-avatar', depth === 0 && 'comment-avatar-root');

  const body = (
    <div
      id={`comment-node-${comment.id}`}
      className={cls('comment single-comment-node', place, `comment--deep-${depth}`, depth > 3 && 'comment--too-deep')}
    >
      {/* the target of "#comment-3pl99" links; 8px above the comment */}
      <a id={`comment-${comment.code}`} className="comment-anchor" aria-hidden="true" />
      <div className="comment__inner">
        {author ? (
          <a href={`/${author.username}`} className={avatarClass}>
            <img className="crayons-avatar__image" width={32} height={32} src={author.avatarUrl ?? SLOAN} alt={`${author.username} profile image`} loading="lazy" />
          </a>
        ) : (
          <span className={avatarClass}>
            <img className="crayons-avatar__image" width={32} height={32} src={SLOAN} alt="Sloan, the sloth mascot" loading="lazy" />
          </span>
        )}

        <div className={cls('inner-comment comment__details', replying && 'replying')}>
          <div className="comment__content crayons-card">
            {!author ? (
              <div className="comment-deleted">Comment deleted</div>
            ) : (
              <>
                <div className="comment__header">
                  {/* phones: the name is a link. 768+: a button that opens a profile card on dev.to (not built) */}
                  <a href={`/${author.username}`} className="crayons-link crayons-link--secondary comment-name-mobile">
                    {author.name}
                    {author.username === ctx.postAuthor && <span className="crayons-hover-tooltip comment-op comment-op-mobile" data-tooltip="Author">{MEDAL_ICON}</span>}
                  </a>
                  <div className="comment-name-desktop">
                    <button type="button" className="crayons-btn crayons-btn--ghost comment-name-btn">
                      {author.name}
                    </button>
                    {author.username === ctx.postAuthor && <span className="crayons-hover-tooltip comment-op comment-op-desktop" data-tooltip="Author">{MEDAL_ICON}</span>}
                  </div>
                  <span className="comment-dot" role="presentation">•</span>
                  <a href={link} className="comment-date crayons-link crayons-link--secondary">
                    <time dateTime={comment.createdAt}>{commentDate(comment.createdAt)}</time>
                  </a>
                  <div className="comment__dropdown">
                    {/* placeholder: the menu (Copy link, Report abuse) comes in a later lesson */}
                    <button type="button" aria-label="Toggle dropdown menu" className="comment__dropdown-trigger crayons-btn crayons-btn--s crayons-btn--ghost crayons-btn--icon">
                      {MORE_ICON}
                    </button>
                  </div>
                </div>
                {/* bodyHtml was cleaned by the API (clean-html.ts), so it is safe to insert */}
                <div className="comment__body text-styles text-styles--secondary body" dangerouslySetInnerHTML={{ __html: comment.bodyHtml }} />
              </>
            )}
          </div>

          {author && (
            <footer className="comment__footer">
              {/* imported comments have no like count: dev.to shows just the heart when there are 0 likes */}
              <button type="button" aria-label="like" className="crayons-tooltip__activator crayons-btn crayons-btn--ghost crayons-btn--icon crayons-btn--s comment-footer-btn">
                {HEART_ICON}
                <span className="crayons-tooltip__content">Like</span>
              </button>
              {/* Forem: Reply on the first 2 levels, or on a comment without replies; else "Thread" */}
              {depth < 2 || replies.length === 0 ? (
                <button type="button" onClick={openReply} className="crayons-btn crayons-btn--ghost crayons-btn--s crayons-btn--icon-left comment-footer-btn">
                  {REPLY_ICON}
                  <span className="comment-reply-label">Reply</span>
                </button>
              ) : (
                <span className="comment-thread">
                  {THREAD_ICON}
                  Thread
                </span>
              )}
            </footer>
            
          )}
          
          {/* the reply box: opened by Reply, closed by Dismiss or after sending */}
          {replying && (
            <CommentForm
              postId={ctx.postId}
              parentId={comment.id}
              loggedIn={ctx.loggedIn}
              onPosted={(c) => {
                setPosted((list) => [c, ...list]);
                setReplying(false);
              }}
              onDismiss={() => setReplying(false)}
            />
          )}
        </div>
      </div>

      {replies.map((reply) => (
        <CommentNode key={reply.comment.id} node={reply} depth={depth + 1} ctx={ctx} />
      ))}
    </div>
  );

  // Forem wraps only the first 3 levels in <details> (collapsible). Deeper replies collapse with their parent.
  if (depth >= 3) return body;
  return (
    <details className={cls('comment-wrapper', `comment-wrapper--deep-${depth}`, place)} open>
      <summary aria-label="Toggle this comment (and replies)">
        <span className={cls('comment-toggle-icons', depth === 0 && 'comment-toggle-icons-root')}>
          {COLLAPSE_ICON}
          {EXPAND_ICON}
        </span>{' '}
        {/* shown only while collapsed (CSS), like dev.to's commentsPage.js: "theB + 19 replies" */}
        <span className="js-collapse-comment-content">{below > 0 ? `${name} + ${below} replies` : name}</span>
      </summary>
      {body}
    </details>
  );
}

type Props = {
  postId: string;
  comments: Comment[];
  commentsCount: number; // the post's total (the title's number)
  limit: number; // how many top-level comments were asked for
  postUrl: string;
  postAuthor: string; // username: their comments get the "Author" medal
  myAvatarUrl: string | null; // the comment box's picture (null = logged out)
  loggedIn: boolean;
};

export function Comments({ postId, comments, commentsCount, limit, postUrl, postAuthor, myAvatarUrl, loggedIn }: Props) {
  const tree = buildTree(comments);
  // top-level comments you just wrote: shown first, newest on top (Forem: first child of the list)
  const [posted, setPosted] = useState<Comment[]>([]);
  const count = useCommentsCount(postId, commentsCount); // +1 per comment you write (the left column's too)
  const ctx = { postId, postUrl, postAuthor, loggedIn };

  return (
    <section id="comments" className="text-padding comments-section">
      <header className="comments-header">
        <h2 className="crayons-subtitle-1">Top comments ({count})</h2>
        {/* placeholder: notifications for new comments */}
        <span className="crayons-btn crayons-btn--outlined">Subscribe</span>
      </header>

      <CommentForm
        postId={postId}
        parentId={null}
        avatarUrl={myAvatarUrl ?? DEFAULT_AVATAR}
        loggedIn={loggedIn}
        onPosted={(c) => setPosted((list) => [c, ...list])}
      />

      <div className="comments">
        {posted.map((c) => (
          <CommentNode key={c.id} node={{ comment: c, replies: [] }} depth={0} ctx={ctx} />
        ))}
        {tree.map((node) => (
          <CommentNode key={node.comment.id} node={node} depth={0} ctx={ctx} />
        ))}
      </div>

      <div className="comments-actions">
        {/* Forem: when the post has more comments than were shown. The full page isn't built yet */}
        {count > limit && (
          <div className="comments-view-full">
            <a className="crayons-btn crayons-btn--secondary">View full discussion ({count} comments)</a>
          </div>
        )}
        <nav className="comments-conduct" aria-label="Conduct controls">
          <a className="crayons-link crayons-link--secondary">Code of Conduct</a>
          <span className="comments-conduct-dot" role="presentation">•</span>
          <a className="crayons-link crayons-link--secondary">Report abuse</a>
        </nav>
      </div>
    </section>
  );
}