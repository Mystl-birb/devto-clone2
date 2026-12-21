import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { serverApi } from '../../../../lib/api';
import { DashboardShell } from '../DashboardShell';
import { ChevronIcon, GroupIcon, TagIcon } from '../icons';
import type { Tag } from '@devto/contract';
import { FollowedTag } from '../FollowedTag';

export const metadata: Metadata = { title: 'Dashboard - DEV Community' };

type Section = { title: string; list?: 'followers' | 'following'; empty: React.ReactNode };

// The URL names are dev.to's
const SECTIONS: Record<string, Section | undefined> = {
  user_followers: { title: 'Followers', list: 'followers', empty: "You don't have any followers yet..." },
  following_users: { title: 'Following users', list: 'following', empty: "You don't follow any users..." },
  following_organizations: { title: 'Following orgs', empty: "You don't follow any orgs yet..." },
  following_tags: {
    title: 'Following tags',
    empty: <>Follow tags to personalize your feed. You can explore popular tags <Link href="/tags">here</Link>.</>,
  },
};

export default async function DashboardSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const section = SECTIONS[(await params).section];
  if (!section) notFound();

    const api = await serverApi();
  let people: { username: string; name: string; avatarUrl: string | null }[] = [];
  let tags: Tag[] = []; // orgs: always empty
  if (section.list) {
    const res = await api.dashboard.people({ params: { list: section.list } });
    if (res.status !== 200) redirect('/login'); // logged out
    people = res.body.people;
  } else if (section.title === 'Following tags') {
    const res = await api.dashboard.tags();
    if (res.status !== 200) redirect('/login');
    tags = res.body.tags;
  }

  return (
    <DashboardShell section={section.title}>
    {tags.length > 0 ? (
        <div className="dashboard-grid dashboard-grid--tags">
          {tags.map((tag) => (
            <FollowedTag key={tag.name} tag={tag} />
          ))}
        </div>
      ) : people.length > 0 ? (
        <div className="dashboard-grid">
          {people.map((person) => (
            <div key={person.username} className="dashboard-panel dashboard-profile">
              <Link href={`/${person.username}`}>
                {person.avatarUrl ? <img src={person.avatarUrl} alt="" /> : <span className="dashboard-profile__blank" />}
                <div>
                  <h2 title={person.name}>{person.name}</h2>
                  <span>@{person.username}</span>
                </div>
                <ChevronIcon size={18} />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="dashboard-panel dashboard-empty">
          {section.title === 'Following tags' ? <TagIcon size={36} /> : <GroupIcon size={36} />}
          <p>{section.empty}</p>
        </div>
      )}
    </DashboardShell>
  );
}