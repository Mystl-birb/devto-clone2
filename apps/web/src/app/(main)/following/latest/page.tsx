import { HomeFeed } from '../../HomeFeed';

export const dynamic = 'force-dynamic';

// "/following/latest" = the "..." menu's "Latest (Following only)"
export default function FollowingLatestPage() {
  return <HomeFeed view="following-latest" path="/following/latest" />;
}