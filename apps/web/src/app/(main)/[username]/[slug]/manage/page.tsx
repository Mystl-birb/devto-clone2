import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getMe, serverApi } from '../../../../../lib/api';
import { ManageSidebar } from './ManageSidebar';

export const metadata: Metadata = { title: 'Manage Post - DEV Community' };

type Props = { params: Promise<{ username: string; slug: string }> };

// "Dec 21", or "Dec 21 '25" for another year (Forem readable_publish_date)
function shortDate(iso: string) {
  const date = new Date(iso);
  const text = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const year = date.getUTCFullYear();
  return year === new Date().getUTCFullYear() ? text : `${text} '${String(year).slice(2)}`;
}

// /:username/:slug/manage (Forem articles/manage.html.erb, texts word for word)
export default async function ManagePostPage({ params }: Props) {
  const { username, slug } = await params;
  const api = await serverApi();
  const [me, res] = await Promise.all([getMe(), api.posts.get({ params: { username, slug } })]);
  if (!me) redirect('/login');
  if (res.status !== 200 || res.body.author.username !== me.username) notFound(); // only your own posts
  const post = res.body;
  const path = `/${username}/${slug}`;

  return (
    <div className="manage-page">
      <ManageSidebar />

      <div className="manage-main">
        <nav className="manage-nav">
          <Link href="/dashboard" className="crayons-link">Dashboard</Link> 👉 Manage Your Post
        </nav>

        <div className="crayons-card manage-card" id="section-overview">
          <h2 className="crayons-title">Post Overview</h2>
          <h3><Link href={path} className="crayons-link">{post.title}</Link></h3>
          {post.published ? (
            <>
              <div className="manage-date">
                Published <time dateTime={post.createdAt}>{shortDate(post.createdAt)}</time>
              </div>
              <div>
                {post.tags.map((tag) => (
                  <Link key={tag} href={`/t/${tag}`} className="crayons-tag">
                    <span className="crayons-tag__prefix">#</span>
                    {tag}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="manage-notice">
              <strong>Draft</strong> - This post is not published yet.
            </div>
          )}
        </div>

        {post.published && (
          <div className="crayons-card manage-card" id="section-stats">
            <div className="manage-stats-head">
              <h2 className="crayons-title">Statistics</h2>
              <button type="button" className="crayons-btn crayons-btn--outlined">View Detailed Stats</button>
            </div>
            <div className="manage-stats">
              {/* we don't store views: dev.to's text for a low number */}
              <div className="crayons-card"><span>Page Views</span><strong>{'< 25'}</strong></div>
              <div className="crayons-card">
                <span>Reactions</span>
                <strong>{post.reactionsCount.toLocaleString('en-US')}</strong>
              </div>
              <div className="crayons-card">
                <span>Comments</span>
                <strong>{post.commentsCount.toLocaleString('en-US')}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="crayons-card manage-card" id="section-edit">
          <h2 className="crayons-title">Edit Post</h2>
          <p>Make changes to your post content, title, tags, or cover image.</p>
          <Link href={`${path}/edit`} className="crayons-btn">Edit Post</Link>
        </div>

        {/* placeholder: the button does nothing yet */}
        <div className="crayons-card manage-card" id="section-pin">
          <h2 className="crayons-title">Pin to Profile</h2>
          <p>
            Pinning a post to your profile makes it appear at the top of your profile page. You can pin up to 5 posts to
            highlight your best work.
          </p>
          <button type="button" className="crayons-btn">Pin to Profile</button>
        </div>

        {/* placeholder: the button does nothing yet */}
        <div className="crayons-card manage-card" id="section-discussion">
          <h2 className="crayons-title">Discussion Lock</h2>
          <p>
            Locking the discussion prevents new comments from being posted. Existing comments will remain visible. This is
            useful if you want to close the conversation on your article.
          </p>
          <button type="button" className="crayons-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 10h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1h1V9a7 7 0 0 1 14 0v1zm-2 0V9A5 5 0 0 0 7 9v1h10zm-6 4v4h2v-4h-2z" />
            </svg>
            Lock Discussion
          </button>
        </div>

        <div className="crayons-card manage-card" id="section-delete">
          <h2 className="crayons-title">Delete Post</h2>
          <div className="manage-notice">
            <strong>Recommendation:</strong> Instead of deleting, consider unpublishing your post. This keeps your content
            and its history while removing it from public view. You can always republish it later.
          </div>
          <p>
            <strong>Warning:</strong> Deleting your post is permanent and cannot be undone. All comments, reactions, and
            statistics will be lost.
          </p>
          <Link href={`${path}/delete_confirm`} className="crayons-btn crayons-btn--danger">Delete Post</Link>
        </div>

        <div className="crayons-card manage-card" id="section-tips">
          <h2 className="crayons-title">Tips:</h2>
          <ol className="manage-tips">
            <li>
              Write your own tweet about the post, describing personally why you wrote it or why people might find it
              useful. We may retweet you.
            </li>
            <li>
              Share to link aggregators such as <a href="https://www.reddit.com">Reddit</a>. Try to choose the most
              topic-specific subreddits, such as <a href="https://www.reddit.com/r/javascript">/r/javascript</a> or{' '}
              <a href="https://www.reddit.com/r/python">/r/python</a>, etc.{' '}
              <em>Warning: jerks and trolls may be lurking.</em>
            </li>
            <li>
              Share with your co-workers or local communities. Ask people to leave questions for you in the comments.
              It&apos;s a great way to spark additional discussion.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}