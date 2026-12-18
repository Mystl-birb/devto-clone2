import { HomeFeed } from '../HomeFeed';

export const dynamic = 'force-dynamic';

// "/following" = posts from people you follow. We have no follows yet, so it shows dev.to's empty state.
export default function FollowingPage() {
  return <HomeFeed view="following" path="/following" />;
}