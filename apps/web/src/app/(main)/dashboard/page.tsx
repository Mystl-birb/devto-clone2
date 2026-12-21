import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DashboardQuerySchema, type DashboardPost, type DashboardQuery } from '@devto/contract';
import { serverApi } from '../../../lib/api';
import { DashboardShell } from './DashboardShell';
import { RowMenu } from './RowMenu';
import { SortSelect } from './SortSelect';
import { CommentIcon, EyeIcon, HeartIcon, LightningIcon, PencilIcon, PostIcon, SearchIcon } from './icons';

export const metadata: Metadata = { title: 'Dashboard - DEV Community' };

const DEFAULTS = DashboardQuerySchema.parse({}); // every .catch() value
const TABS = [
  { filter: 'all', label: 'All' },
  { filter: 'published', label: 'Published' },
  { filter: 'draft', label: 'Drafts' },
] as const;

// The current URL with something changed: link(query, { filter: 'draft' }) -> "/dashboard?q=nest&filter=draft"
function link(query: DashboardQuery, change: Partial<DashboardQuery>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...query, ...change })) {
    if (value !== DEFAULTS[key as keyof DashboardQuery]) params.set(key, value); // defaults stay out of the URL
  }
  const text = params.toString();
  return text ? `/dashboard?${text}` : '/dashboard';
}

// "Dec 21", or "Dec 21, 2025" for another year
function shortDate(iso: string) {
  const date = new Date(iso);
  const sameYear = date.getUTCFullYear() === new Date().getUTCFullYear();
  return date.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: sameYear ? undefined : 'numeric', timeZone: 'UTC',
  });
}

type MetricProps = {
  name: 'reactions' | 'comments' | 'views';
  Icon: typeof HeartIcon;
  total: string;
  bars?: { title: string; value: number }[]; // one per published post in the list
};

function Metric({ name, Icon, total, bars = [] }: MetricProps) {
  const max = Math.max(0, ...bars.map((bar) => bar.value));
  return (
    <div className="dashboard-panel dashboard-metric" data-metric={name}>
      <span className="dashboard-metric__label">
        <span className="dashboard-metric__icon"><Icon size={19} /></span>
        <span>Total post {name}</span>
      </span>
      <strong>{total}</strong>
      {/* Forem: only with 2+ posts and something to compare */}
      {bars.length > 1 && max > 0 && (
        <span className="dashboard-metric__bars" aria-hidden="true">
          {bars.map((bar, i) => (
            <span key={i} style={{ height: `${(bar.value / max) * 100}%` }} title={`${bar.title} · ${bar.value}`} />
          ))}
        </span>
      )}
    </div>
  );
}

function Row({ post, username }: { post: DashboardPost; username: string }) {
  const path = `/${username}/${post.slug}`;
  return (
    <div className="dashboard-story">
      <div className="dashboard-story__title">
        <h3><Link href={path} title={post.title}>{post.title}</Link></h3>
        {post.published && (
          <p className="dashboard-story__details">
            <span>Published: {shortDate(post.createdAt)}</span>
            {post.editedAt && <span>Edited: {shortDate(post.editedAt)}</span>}
          </p>
        )}
      </div>
      {post.published ? (
        <div className="dashboard-story__metrics">
          <span title="Reactions"><HeartIcon size={18} />{post.reactionsCount}</span>
          <span title="Comments"><CommentIcon size={18} />{post.commentsCount}</span>
          {/* we don't store views: dev.to's text for a low number */}
          <span title="Views"><EyeIcon size={18} />{'< 25'}</span>
        </div>
      ) : (
        <div><Link href={`${path}/edit`} className="dashboard-badge">Draft</Link></div>
      )}
      <div className="dashboard-story__actions">
        {post.published ? (
          <Link href={`${path}/manage`} className="dashboard-action" aria-label={`Manage post: ${post.title}`}>Manage</Link>
        ) : (
          <Link href={`${path}/delete_confirm`} className="dashboard-action dashboard-action--danger">Delete</Link>
        )}
        <Link href={`${path}/edit`} className="dashboard-action dashboard-action--edit" aria-label={`Edit post: ${post.title}`}>
          <PencilIcon size={15} />
          Edit
        </Link>
        <RowMenu label={`More options for post: ${post.title}`}>
          <button type="button" className="crayons-link crayons-link--block">Stats</button>
          <button type="button" className="crayons-link crayons-link--block">Archive post</button>
        </RowMenu>
      </div>
    </div>
  );
}

// No posts to list: the text depends on why
function Empty({ query }: { query: DashboardQuery }) {
  if (query.q) {
    return (
      <div className="dashboard-empty">
        <SearchIcon size={36} />
        <p>No posts match “{query.q}”.</p>
        <Link href={link(query, { q: '' })} className="dashboard-btn dashboard-btn--secondary">Clear search</Link>
      </div>
    );
  }
  if (query.filter !== 'all') {
    return (
      <div className="dashboard-empty">
        <PostIcon size={36} />
        <p>No {query.filter} posts here.</p>
        <Link href={link(query, { filter: 'all' })} className="dashboard-btn dashboard-btn--secondary">Show all posts</Link>
      </div>
    );
  }
  return (
    <div className="dashboard-empty">
      <PostIcon size={36} />
      {query.state === 'status' ? (
        <p>You don&apos;t have any quickie posts here yet...</p>
      ) : (
        <>
          <p>This is where you can manage your posts, but you haven&apos;t written anything yet.</p>
          <Link href="/new" className="dashboard-btn">Write your first post now</Link>
        </>
      )}
    </div>
  );
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function DashboardPage({ searchParams }: Props) {
  const query = DashboardQuerySchema.parse(await searchParams); // never throws: every field has a .catch()
  const api = await serverApi();
  const res = await api.dashboard.posts({ query });
  if (res.status !== 200) redirect('/login'); // logged out
  const { username, posts, totals } = res.body;

  const quickies = query.state === 'status';
  const published = posts.filter((p) => p.published);

  return (
    <DashboardShell section="Posts">
      <div className="dashboard-summary">
        <Metric
          name="reactions"
          Icon={HeartIcon}
          total={totals.reactions.toLocaleString('en-US')}
          bars={published.map((p) => ({ title: p.title, value: p.reactionsCount }))}
        />
        <Metric
          name="comments"
          Icon={CommentIcon}
          total={totals.comments.toLocaleString('en-US')}
          bars={published.map((p) => ({ title: p.title, value: p.commentsCount }))}
        />
        <Metric name="views" Icon={EyeIcon} total="< 500" />
      </div>

      <section className="dashboard-panel">
        <div className="dashboard-toolbar">
          <div className="dashboard-toolbar__views">
            <h2>{quickies ? 'Quickie posts' : 'Posts'}</h2>
            <Link href={link(query, { state: quickies ? 'full' : 'status' })} className="dashboard-toolbar__link">
              {quickies ? <PostIcon size={16} /> : <LightningIcon size={16} />}
              {quickies ? 'Show full posts' : 'Show quickie posts'}
            </Link>
          </div>

          {(posts.length > 0 || query.q) && (
            // key: a new search or sort in the URL rebuilds the form, so the boxes show the new values
            <Form key={`${query.q}|${query.sort}`} action="/dashboard" className="dashboard-toolbar__filters" role="search">
              {quickies && <input type="hidden" name="state" value="status" />}
              {query.filter !== 'all' && <input type="hidden" name="filter" value={query.filter} />}
              <div className="dashboard-search">
                <input type="search" name="q" defaultValue={query.q} placeholder="Search titles" aria-label="Search titles" autoComplete="off" />
                <button type="submit" aria-label="Search titles"><SearchIcon size={18} /></button>
              </div>
              <SortSelect value={query.sort} />
            </Form>
          )}
        </div>

        {(posts.length > 0 || query.q || query.filter !== 'all') && (
          <nav className="dashboard-toolbar" aria-label="Filter posts by status">
            <div className="dashboard-tabs">
              {TABS.map(({ filter, label }) => (
                <Link
                  key={filter}
                  href={link(query, { filter })}
                  className="dashboard-action"
                  aria-current={query.filter === filter ? 'page' : undefined}
                >
                  {label}
                </Link>
              ))}
              {/* for show: we can't schedule posts yet */}
              <button type="button" className="dashboard-action">Scheduled</button>
            </div>
          </nav>
        )}

        {posts.length > 0 ? (
          posts.map((post) => <Row key={post.id} post={post} username={username} />)
        ) : (
          <Empty query={query} />
        )}
      </section>
    </DashboardShell>
  );
}