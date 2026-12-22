import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMe, serverApi } from '../../../../lib/api';
import { ArticleActions } from './ArticleActions';
import { ReactionsEngagement } from './ReactionsEngagement';
import { Comments } from './Comments';
import { CommentSortSchema } from '@devto/contract';
import { PostSidebar } from './PostSidebar';
import { ModerationButton } from './ModerationButton';
import { TagLink } from '../../TagLink';

export const dynamic = 'force-dynamic'; // render on every request

// What Next gives this page: the two [bracket] parts of the URL
type Props = {
  params: Promise<{ username: string; slug: string }>;
  searchParams: Promise<{ comments_sort?: string }>; // the ?comments_sort= part of the URL
};

// cache() = ask the API once per request, even though the title AND the page both need the post
const getPost = cache(async (username: string, slug: string) => {
  const api = await serverApi();
  const res = await api.posts.get({ params: { username, slug } });
  return res.status === 200 ? res.body : null;
});

// The browser tab title, like dev.to: "Post title - DEV Community"
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username, slug } = await params;
  const post = await getPost(username, slug);
  return { title: post ? `${post.title} - DEV Community` : 'Not Found - DEV Community' };
}

// "Dec 15" this year, "Mar 3, 2025" for older posts
function postedDate(iso: string) {
  const d = new Date(iso);
  const thisYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: thisYear ? undefined : 'numeric' });
}

// Forem's Article#processed_description: the post's text, cut at a word to at most 104 characters
// (Rails truncate: 101 + "..."). Used as the summary when sharing.
function processedDescription(bodyHtml: string, authorName: string) {
  const text = bodyHtml
    .replace(/<[^>]*>/g, '') // strip the HTML tags, keep the text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&'); // last, so "&amp;lt;" becomes "&lt;" and not "<"
  if (!text.trim()) return `A post by ${authorName}`; // Forem's fallback for an empty post
  if (text.length <= 104) return text.replace(/\n/g, ' ').trim();
  const space = text.lastIndexOf(' ', 101); // the last space at or before character 101 (room for "...")
  const stop = space === -1 ? 101 : space; // no space at all: cut mid-word
  return (text.slice(0, stop) + '...').replace(/\n/g, ' ').trim();
}

export default async function PostPage({ params, searchParams }: Props) {
  const { username, slug } = await params;
    // Forem fetch_sort_order: a valid ?comments_sort= value, anything else = "top"
  const parsedSort = CommentSortSchema.safeParse((await searchParams).comments_sort);
  const sort = parsedSort.success ? parsedSort.data : 'top';
    // both at once: the post, and who is looking at it
  const [post, me] = await Promise.all([getPost(username, slug), getMe()]);
  if (!post) notFound(); // shows the 404 page and stops here

  const authorUrl = `/${post.author.username}`;
  const postUrl = `${authorUrl}/${post.slug}`;
  // Forem (StoriesController): 10 top-level comments when logged out, 30 logged in (50 on #discuss posts)
  const commentLimit = !me ? 10 : post.tags.includes('discuss') ? 50 : 30;
  const api = await serverApi();
  const isAuthor = me?.username === post.author.username; // ?. = "if me is null, the answer is undefined"
  const isAdmin = me?.role === 'ADMIN';
  // all three at once: the comments, the sidebar, and (someone else's post, logged in) do I follow the author?
  const [commentsRes, sidebarRes, followRes] = await Promise.all([
    api.comments.list({ query: { postId: post.id, limit: commentLimit, sort } }),
    api.posts.sidebar({ params: { username, slug } }),
    me && !isAuthor ? api.follows.status({ params: { username: post.author.username } }) : null,
  ]);
  const comments = commentsRes.status === 200 ? commentsRes.body.comments : [];
  const follow = followRes?.status === 200 ? followRes.body : { following: false, followsMe: false };

  return (
    <div className="article-layout">
      
      {/* left: reactions, comments, save... (phones: a bar stuck to the bottom). Drafts get none, like dev.to */}
      <aside className="article-actions" aria-label="Article actions">
                {post.published ? (
          <ArticleActions
            postId={post.id}
            commentsCount={post.commentsCount}
            loggedIn={!!me}
            moderation={isAdmin ? <ModerationButton postId={post.id} /> : null}
            share={{
              path: postUrl,
              title: post.title,
              authorName: post.author.name,
              description: processedDescription(post.bodyHtml, post.author.name),
            }}
          />
                ) : (
          // Forem: on an unpublished post, admins get a bar with only the shield
          isAdmin && (
            <div className="crayons-article-actions">
              <div className="crayons-article-actions__inner">
                <ModerationButton postId={post.id} />
              </div>
            </div>
          )
        )}
      </aside>

      <div>
         {/* drafts: dev.to's notice, word for word. "Click to edit" only for the author */}
        {!post.published && (
          <div className="article-unpublished" aria-live="polite">
            <strong>Unpublished Post.</strong> This URL is public but secret, so share at your own discretion.{' '}
            {isAuthor && <Link href={`${postUrl}/edit`}>Click to edit</Link>}
          </div>
        )}

        <article className="crayons-card crayons-article">
          <header className="crayons-article__header">
            {post.coverImageUrl && (
              <div className="crayons-article__cover">
                <img
                  className="crayons-article__cover__image"
                  src={post.coverImageUrl}
                  alt={`Cover image for ${post.title}`}
                  width={1000}
                  height={420}
                />
              </div>
            )}

            <div className="crayons-article__header__meta">
                <div className="crayons-article__header__top">
                {/* only the author sees this box. Manage (published posts only) and Stats are placeholders */}
                {isAuthor && (
                  <div className={`article-author-actions${post.published ? '' : ' article-author-actions-draft'}`}>
                    <Link href={`${postUrl}/edit`} className="article-author-action" rel="nofollow">
                      Edit
                    </Link>
                    {post.published && <Link href={`${postUrl}/manage`} className="article-author-action">Manage</Link>}
                    <a className="article-author-action">Stats</a>
                  </div>
                )}
                <div className="article-author">
                  {post.author.avatarUrl && (
                    <Link href={authorUrl}>
                      <img className="article-author-avatar" src={post.author.avatarUrl} alt={post.author.name} width={40} height={40} />
                    </Link>
                  )}
                  <div className="article-author-text">
                    <Link href={authorUrl} className="crayons-link article-author-name">
                      {post.author.name}
                    </Link>
                    <p className="article-posted">
                      <span>
                        Posted on <time dateTime={post.createdAt}>{postedDate(post.createdAt)}</time>
                      </span>
                    </p>
                  </div>
                </div>
              </div>
              
              {/* the reaction counts row: dev.to only renders it when the post has reactions */}
              {post.published && post.reactionsCount > 0 && <ReactionsEngagement postId={post.id} loggedIn={!!me} />}
              <h1 className="article-title">{post.title}</h1>

              <div className="article-tags">
                {post.tags.map((tag) => (
                <TagLink key={tag} name={tag} color={post.tagColors[tag]} />
                ))}
              </div>
            </div>
          </header>

          <div className="crayons-article__main">
            {/* bodyHtml was cleaned by the API (clean-html.ts), so it is safe to insert */}
            <div
              className="crayons-article__body text-styles"
              id="article-body"
              dangerouslySetInnerHTML={{ __html: post.bodyHtml }}
            />
          </div>
          
          {/* dev.to: comments only on published posts */}
          {post.published && (
            <Comments
              postId={post.id}
              comments={comments}
              commentsCount={post.commentsCount}
              limit={commentLimit}
              postUrl={postUrl}
              postAuthor={post.author.username}
              myAvatarUrl={me?.avatarUrl ?? null}
              loggedIn={!!me}
              myUsername={me?.username ?? null}
              sort={sort}
            />
          )}
        </article>
      </div>

    {/* right: the author card + "More from" or "Trending" */}
      {sidebarRes.status === 200 ? (
        <PostSidebar
          data={sidebarRes.body}
          isMe={isAuthor}
          loggedIn={!!me}
          following={follow.following}
          followsMe={follow.followsMe}
        />
      ) : (
        <aside className="article-sidebar" />
      )}
    </div>
  );
}