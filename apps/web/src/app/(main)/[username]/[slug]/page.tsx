import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { serverApi } from '../../../../lib/api';

export const dynamic = 'force-dynamic'; // render on every request

// What Next gives this page: the two [bracket] parts of the URL
type Props = { params: Promise<{ username: string; slug: string }> };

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

export default async function PostPage({ params }: Props) {
  const { username, slug } = await params;
  const post = await getPost(username, slug);
  if (!post) notFound(); // shows the 404 page and stops here

  const authorUrl = `/${post.author.username}`;

  return (
    <div className="article-layout">
      {/* left: reaction buttons (reactions lesson) */}
      <aside className="article-actions" aria-label="Article actions" />

      <div>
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

              <h1 className="article-title">{post.title}</h1>

              <div className="article-tags">
                {post.tags.map((tag) => (
                  <Link key={tag} href={`/t/${tag}`} className="crayons-tag">
                    <span className="crayons-tag__prefix">#</span>
                    {tag}
                  </Link>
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
        </article>
      </div>

      {/* right: author card (next lesson) */}
      <aside className="article-sidebar" />
    </div>
  );
}