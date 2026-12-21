import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { FeedSort, PostLink, TopPeriod } from '@devto/contract';
import { getMe, serverApi } from '../../../../../lib/api';
import { FeedIcon } from '../../../feedIcons';
import { InfiniteFeed } from '../../../InfiniteFeed';
import { NoResults } from '../../../NoResults';
import { PostCard } from '../../../PostCard';
import { TagButtons } from '../../../TagButtons';
import { tagColor } from '../../../TagLink';

const PAGE_SIZE = 20; // the API's page size
const MAX_PAGE = 100; // Forem TaggedArticlesController
const PERIODS: { period: TopPeriod; label: string }[] = [
  { period: 'week', label: 'Week' },
  { period: 'month', label: 'Month' },
  { period: 'year', label: 'Year' },
  { period: 'infinity', label: 'Infinity' },
];

type Feed = { sort: FeedSort; period: TopPeriod; page: number };

// What comes after /t/webdev: nothing, /latest, /top/month or /page/2. Anything else = null = 404
function parseFeed(parts: string[] = []): Feed | null {
  const path = parts.join('/');
  if (path === '') return { sort: 'relevant', period: 'week', page: 1 };
  if (path === 'latest') return { sort: 'latest', period: 'week', page: 1 };
  const top = PERIODS.find((p) => path === `top/${p.period}`);
  if (top) return { sort: 'top', period: top.period, page: 1 };
  const page = path.match(/^page\/([1-9]\d*)$/); // "page/" + a number that doesn't start with 0
  if (page && Number(page[1]) <= MAX_PAGE) return { sort: 'relevant', period: 'week', page: Number(page[1]) };
  return null;
}

// Which page numbers to show (Forem's rule): 1-9 at first, later a window around the current page
function pageNumbers(page: number, pages: number) {
  const early = pages < 10 || page < 4;
  const first = early ? 1 : page - 3;
  const last = Math.min(pages, early ? 9 : page + 5);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i); // Python: range(first, last + 1)
}

type Props = { params: Promise<{ tag: string; feed?: string[] }> };

async function getTag(params: Props['params']) {
  // the URL holds "espa%C3%B1ol": decode it back to "español"
  const name = decodeURIComponent((await params).tag).toLowerCase();
  const api = await serverApi();
  const res = await api.tags.get({ params: { name } });
  return res.status === 200 ? res.body : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = await getTag(params);
  return { title: `${tag?.prettyName ?? tag?.name ?? 'Tag'} - DEV Community` };
}

export default async function TagPage({ params }: Props) {
  const feed = parseFeed((await params).feed);
  if (!feed) notFound();
  const [tag, me] = await Promise.all([getTag(params), getMe()]);
  if (!tag) notFound();

  const { sort, period, page } = feed;
  const path = `/t/${tag.name}`;
  const loggedIn = me !== null;
  if (loggedIn && page > 1) redirect(path); // logged in you scroll instead of using page numbers

  const api = await serverApi();
  const query = { tag: tag.name };
  const [res, sideRes] = await Promise.all([
    api.posts.list({ query: { page, sort, period, tag: tag.name } }),
    loggedIn ? api.posts.discussions({ query }) : api.posts.trending({ query }),
  ]);
  if (res.status !== 200) throw new Error('Could not load posts');
  const { posts, hasMore } = res.body;
  const sidePosts: (PostLink & { commentsCount?: number })[] = sideRes.status === 200 ? sideRes.body.posts : [];
  const pages = Math.min(Math.max(Math.ceil(tag.postsCount / PAGE_SIZE), 1), MAX_PAGE);

  return (
    <>
      <div className="tag-page tag-top">
        <div className="tag-header" style={tagColor(tag.color)}>
          <div className="tag-header__cover" />
          <header className="tag-header__main">
            {tag.badgeUrl && (
              <div className="tag-header__logo">
                {/* dev.to tilts each badge by the tag's id; we have no id, so by the name's length */}
                <img src={tag.badgeUrl} alt="" style={{ transform: `rotate(${-25 + (tag.name.length % 10) * 5}deg)` }} />
              </div>
            )}
            <div className="tag-header__text">
              <h1 className="crayons-title">
                {tag.prettyName ?? (
                  <>
                    <span>#</span>
                    {tag.name}
                  </>
                )}
              </h1>
              {tag.summary && <p>{tag.summary}</p>}
            </div>
            <TagButtons key={tag.name} name={tag.name} initialFollowing={tag.following} loggedIn={loggedIn} />
          </header>
        </div>
      </div>

      <div className="home">
        <aside className="left-sidebar tag-page tag-sidebar">
          <Link href={`/new/${tag.name}`} className="crayons-btn">
            Create Post
          </Link>
          {tag.rulesHtml && (
            <section className="crayons-card crayons-card--secondary">
              <header>
                <h3>submission guidelines</h3>
              </header>
              {/* safe: the API ran it through cleanHtml */}
              <div className="tag-rules" dangerouslySetInnerHTML={{ __html: tag.rulesHtml }} />
            </section>
          )}
          {!loggedIn && (
            <div className="tag-older">
              <hr />
              <div>Older #{tag.name} posts</div>
              {pageNumbers(page, pages).map((n) =>
                n === page ? (
                  <span key={n}>{n} </span>
                ) : (
                  <Link key={n} href={`${path}/page/${n}`}>
                    {n}{' '}
                  </Link>
                ),
              )}
            </div>
          )}
        </aside>

        <div className="feed">
          {loggedIn ? (
            <nav className="tag-page tag-nav" aria-label="View tagged posts by">
              <ul className="tag-capsule">
                <Tab href={path} label="Relevant" current={sort === 'relevant'} icon={<FeedIcon name="discover" size={18} />} />
                <Tab href={`${path}/latest`} label="Latest" current={sort === 'latest'} icon={<FeedIcon name="latest" size={18} />} />
                <Tab
                  href={`${path}/top/week`}
                  label="Top"
                  current={sort === 'top'}
                  icon={<img src="/icons/fire.svg" alt="" width={18} height={18} />}
                />
              </ul>
              {sort === 'top' && (
                <ul className="tag-periods">
                  {PERIODS.map((p) => (
                    <li key={p.period}>
                      <Link href={`${path}/top/${p.period}`} aria-current={p.period === period ? 'page' : undefined}>
                        {p.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </nav>
          ) : (
            <SignInNotice className="tag-notice--top" />
          )}

          {posts.length === 0 ? (
            <NoResults feedType="discover" />
          ) : loggedIn ? (
            <InfiniteFeed
              key={`${tag.name}-${sort}-${period}`}
              sort={sort}
              period={period}
              tag={tag.name}
              firstPage={posts}
              firstHasMore={hasMore}
            />
          ) : (
            <>
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
              <SignInNotice className="tag-notice--bottom" />
            </>
          )}
        </div>

        <aside className="right-sidebar tag-side">
          {page === 1 && sidePosts.length > 0 && (
            <section className="side-card">
              <header className="side-card-header">
                <h3>{loggedIn ? '#discuss' : 'trending guides/resources'}</h3>
              </header>
              <div>
                {sidePosts.map((post) => (
                  <Link key={post.id} href={`/${post.username}/${post.slug}`} className="side-card-link">
                    {post.title}
                    {post.commentsCount !== undefined && (
                      <div className="side-card-link-secondary">
                        {post.commentsCount === 1 ? '1 comment' : `${post.commentsCount} comments`}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}

function Tab({ href, label, current, icon }: { href: string; label: string; current: boolean; icon: React.ReactNode }) {
  return (
    <li>
      <Link href={href} aria-current={current ? 'page' : undefined}>
        {icon}
        {/* the hidden bold copy keeps the width the same when the label turns bold */}
        <span className="pill-nav-label">
          <span aria-hidden="true" className="pill-nav-label-bold">
            {label}
          </span>
          <span>{label}</span>
        </span>
      </Link>
    </li>
  );
}

function SignInNotice({ className }: { className: string }) {
  return (
    <div className={`tag-page tag-notice ${className}`}>
      👋 <Link href="/login">Sign in</Link> for the ability to sort posts by <strong>relevant</strong>, <strong>latest</strong>, or{' '}
      <strong>top</strong>.
    </div>
  );
}