import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { NotificationFilterSchema, type NotificationItem, type ReactionCategory } from '@devto/contract';
import { getMe, serverApi } from '../../../../lib/api';
import { REACTIONS } from '../../../../lib/reactions';
import { MarkNotificationsRead } from '../MarkNotificationsRead';

export const metadata: Metadata = { title: 'Notifications - DEV Community' };

const TABS = [
  { filter: 'all', label: 'All', href: '/notifications' },
  { filter: 'comments', label: 'Comments', href: '/notifications/comments' },
  { filter: 'posts', label: 'Posts', href: '/notifications/posts' },
] as const;

// Forem notification tooltips (en.yml): small letter on the 2nd word, unlike the post page drawer
const REACTION_NAMES: Partial<Record<ReactionCategory, string>> = {
  like: 'Like',
  unicorn: 'Unicorn',
  exploding_head: 'Exploding head',
  raised_hands: 'Raised hands',
  fire: 'Fire',
};

const BTN = 'crayons-btn crayons-btn--ghost crayons-btn--s crayons-btn--icon-left';
const icon = (d: string) => (
  <svg className="crayons-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const HEART_ICON = icon('M18.884 12.595l.01.011L12 19.5l-6.894-6.894.01-.01A4.875 4.875 0 0112 5.73a4.875 4.875 0 016.884 6.865zM6.431 7.037a3.375 3.375 0 000 4.773L12 17.38l5.569-5.569a3.375 3.375 0 10-4.773-4.773L9.613 10.22l-1.06-1.062 2.371-2.372a3.375 3.375 0 00-4.492.25v.001z');
const COMMENT_ICON = icon('M10.5 5h3a6 6 0 110 12v2.625c-3.75-1.5-9-3.75-9-8.625a6 6 0 016-6zM12 15.5h1.5a4.501 4.501 0 001.722-8.657A4.5 4.5 0 0013.5 6.5h-3A4.5 4.5 0 006 11c0 2.707 1.846 4.475 6 6.36V15.5z');
const LINK_ICON = icon('M16.773 14.652l-1.06-1.062 1.06-1.06a3.751 3.751 0 10-5.303-5.304l-1.06 1.061-1.062-1.06 1.062-1.06a5.25 5.25 0 117.425 7.425l-1.061 1.06h-.001zm-2.121 2.121l-1.061 1.06a5.25 5.25 0 11-7.425-7.424l1.061-1.061 1.06 1.062-1.06 1.06a3.75 3.75 0 105.303 5.304l1.06-1.06 1.062 1.06v-.001zm-.531-7.955l1.061 1.061-5.303 5.303-1.061-1.061 5.303-5.303z');
const BELL_ICON = icon('M20 17h2v2H2v-2h2v-7a8 8 0 1116 0v7zm-2 0v-7a6 6 0 10-12 0v7h12zm-9 4h6v2H9v-2z');

// Rails time_ago_in_words (Forem uses it on the cards): same steps, same words
function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  const n = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
  let text: string;
  if (minutes < 1) text = 'less than a minute';
  else if (minutes < 45) text = n(minutes, 'minute');
  else if (minutes < 90) text = 'about 1 hour';
  else if (minutes < 1440) text = `about ${n(Math.round(minutes / 60), 'hour')}`;
  else if (minutes < 2520) text = '1 day';
  else if (minutes < 43200) text = n(Math.round(minutes / 1440), 'day');
  else if (minutes < 86400) text = 'about 1 month';
  else if (minutes < 525600) text = n(Math.round(minutes / 43200), 'month');
  else {
    const years = Math.floor(minutes / 525600);
    const rest = minutes % 525600; // minutes past the last full year
    text = rest < 131400 ? `about ${n(years, 'year')}` : rest < 394200 ? `over ${n(years, 'year')}` : `almost ${n(years + 1, 'year')}`;
  }
  return `${text} ago`;
}

type User = NotificationItem['reactors'][number];

function Avatar({ user, className = '' }: { user: User; className?: string }) {
  return (
    <Link href={`/${user.username}`} className={`notification-avatar ${className}`}>
      {user.avatarUrl && <img src={user.avatarUrl} alt={user.username} width={48} height={48} />}
    </Link>
  );
}

const UserLink = ({ user }: { user: User }) => (
  <Link href={`/${user.username}`} className="notification-link">{user.name}</Link>
);

// Forem notifications/_comment.html.erb
function CommentCard({ comment, post }: { comment: NonNullable<NotificationItem['comment']>; post: NotificationItem['post'] }) {
  return (
    <div className="notification">
      <div className="notification-avatars">
        <Avatar user={comment.author} />
      </div>
      <div className="notification__content">
        <header className="notification-head">
          <h2>
            <UserLink user={comment.author} />
            {comment.parent ? ' replied to a thread in ' : ' commented on '}
            <Link href={post.path} className="notification-link">{post.title}</Link>
          </h2>
          <p>
            <Link href={comment.path} className="notification-time">{timeAgo(comment.createdAt)}</Link>
          </p>
        </header>
        {comment.parent && (
          <h3>
            <Link href={comment.parent.path} className="notification__reply-title">
              <span className="notification__reply-title-re">Re: </span>
              {comment.parent.title}
            </Link>
          </h3>
        )}
        <div className="notification__preview">
          <div className="text-styles text-styles--tertiary notification__preview__inner" dangerouslySetInnerHTML={{ __html: comment.bodyHtml }} />
        </div>
        <footer>
          <div className="notification__actions">
            <button type="button" className={BTN}>{HEART_ICON}Like</button>
            <button type="button" className={BTN}>{COMMENT_ICON}Reply</button>
            <Link href={comment.path} className={BTN}>{LINK_ICON}View</Link>
            <button type="button" className={`${BTN} notification-subscribe`}>{BELL_ICON}Subscribe to comments</button>
          </div>
        </footer>
      </div>
    </div>
  );
}

// Forem notifications/_reaction.html.erb (aggregated): "A", "A and B", "A and 3 others"
function ReactionCard({ item }: { item: NotificationItem }) {
  const [first, second] = item.reactors;
  const count = item.reactors.length;
  return (
    <div className="notification">
      <div className="notification-avatars">
        {second ? (
          <>
            <Avatar user={first} className="notification-avatar--small" />
            <Avatar user={second} className="notification-avatar--small notification-avatar--second" />
          </>
        ) : (
          <Avatar user={first} />
        )}
      </div>
      <div className="notification__content notification__content--reaction">
        <span className="notification-reacted">
          <UserLink user={first} />
          {count === 2 && <> and <UserLink user={second} /></>}
          {count > 2 && ` and ${count - 1} others`}
          {' reacted to '}
          <Link href={item.post.path} className="notification-link">{item.post.title}</Link>
          {' with'}
        </span>
        {item.categories.map((category) => {
          const reaction = REACTIONS.find((r) => r.category === category);
          if (!reaction) return null;
          const name = REACTION_NAMES[category] ?? reaction.name;
          return (
            <span key={category} className="crayons-hover-tooltip notification-reaction" data-tooltip={name}>
              <img src={reaction.icon} alt={name} width={24} height={24} className={`reaction-image reaction-icon--${category}`} />
            </span>
          );
        })}
      </div>
    </div>
  );
}

// Next 16: params is a Promise. [[...filter]] = /notifications (no part) or /notifications/comments (1 part)
export default async function NotificationsPage({ params }: { params: Promise<{ filter?: string[] }> }) {
  const { filter: parts = [] } = await params;
  if (parts.length > 1) notFound();
  const parsed = NotificationFilterSchema.safeParse(parts[0] ?? 'all');
  if (!parsed.success) notFound();
  const filter = parsed.data;

  const me = await getMe();
  if (!me) redirect('/login'); // Forem: authenticate_user!

  const api = await serverApi();
  const res = await api.notifications.list({ query: { filter } });
  const notifications = res.status === 200 ? res.body.notifications : [];

  return (
    <div className="notifications-page">
      <main className="notifications-layout">
        <header className="notifications-header">
          <h1 className="notifications-title">Notifications</h1>
          <button type="button" className="notifications-settings">Settings</button>
        </header>

        <nav className="notifications-nav" aria-label="Notifications">
          {TABS.map((tab) => (
            <Link
              key={tab.filter}
              href={tab.href}
              className={tab.filter === filter ? 'crayons-link--current' : undefined}
              aria-current={tab.filter === filter ? 'page' : undefined}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div>
          {notifications.map((item) => {
            const card =
              item.type === 'comment'
                ? item.comment && <CommentCard comment={item.comment} post={item.post} />
                : item.reactors.length > 0 && <ReactionCard item={item} />;
            if (!card) return null;
            return (
              <div key={item.id} className={item.read ? 'spec-notification' : 'spec-notification unseen'}>
                {card}
              </div>
            );
          })}
        </div>
      </main>
      <MarkNotificationsRead />
    </div>
  );
}