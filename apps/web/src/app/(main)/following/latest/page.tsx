import { HomeFeed } from '../../HomeFeed';

export const dynamic = 'force-dynamic';

// "/following/latest" = the "..." menu's "Latest (Following only)". No follows yet -> empty state.
export default function FollowingLatestPage() {
  return <HomeFeed view="following" path="/following/latest" />;
}