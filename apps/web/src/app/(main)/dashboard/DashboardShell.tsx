import Link from 'next/link';
import { redirect } from 'next/navigation';
import { serverApi } from '../../../lib/api';
import {
  AnalyticsIcon, ChevronIcon, EyeOffIcon, GemIcon, GroupIcon, OrganizationIcon,
  PostIcon, RefreshIcon, RobotIcon, SeriesIcon, TagIcon, UserIcon,
} from './icons';

// dev.to's third group: only for show, clicking does nothing. className: the line above / the gem's outline
const DECORATIVE = [
  { label: 'Analytics', Icon: AnalyticsIcon, className: 'dashboard-nav__item--line' },
  { label: 'RSS Import Feeds', Icon: RefreshIcon },
  { label: 'Gems', Icon: GemIcon, count: 0, className: 'dashboard-nav__item--gems' },
  { label: 'Hidden tags', Icon: EyeOffIcon, count: 0 },
  { label: 'Agent Sessions', Icon: RobotIcon, count: 0 },
];

// The title + left menu around every dashboard page. `section` = the menu item to highlight.
export async function DashboardShell({ section, children }: { section: string; children: React.ReactNode }) {
  const api = await serverApi();
  const res = await api.dashboard.counts();
  if (res.status !== 200) redirect('/login'); // logged out
  const { username, posts, followers, followingUsers, followingTags } = res.body;

  // series, tags and orgs: nothing in our app creates them yet, so 0
  const items = [
    { label: 'Posts', href: '/dashboard', Icon: PostIcon, count: posts },
    { label: 'Series', href: `/${username}/series`, Icon: SeriesIcon, count: 0 },
    { label: 'Followers', href: '/dashboard/user_followers', Icon: GroupIcon, count: followers },
    { label: 'Following tags', href: '/dashboard/following_tags', Icon: TagIcon, count: followingTags , line: true }, // line above
    { label: 'Following users', href: '/dashboard/following_users', Icon: UserIcon, count: followingUsers },
    { label: 'Following orgs', href: '/dashboard/following_organizations', Icon: OrganizationIcon, count: 0 },
  ];

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        {section === 'Posts' ? (
          <h1>Dashboard</h1>
        ) : (
          <h1>
            <span>Dashboard</span>
            <ChevronIcon size={22} />
            {section}
          </h1>
        )}
      </header>

      <nav className="dashboard-nav" aria-label="Dashboards">
        <ul>
          {items.map(({ label, href, Icon, count, line }) => (
            <li key={label} className={`dashboard-nav__item ${line ? 'dashboard-nav__item--line' : ''}`}>
              <Link href={href} className="dashboard-nav__link" aria-current={label === section ? 'page' : undefined}>
                <Icon size={19} />
                <span>{label}</span>
                <span className="dashboard-nav__count">{count.toLocaleString('en-US')}</span>
              </Link>
            </li>
          ))}
                    {DECORATIVE.map(({ label, Icon, count, className = '' }) => (
            <li key={label} className={`dashboard-nav__item ${className}`}>
              <button type="button" className="dashboard-nav__link">
                <Icon size={19} />
                <span>{label}</span>
                {count !== undefined && <span className="dashboard-nav__count">{count}</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="dashboard-content">{children}</div>
    </div>
  );
}