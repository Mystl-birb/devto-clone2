import { HomeFeed } from '../HomeFeed';

export const dynamic = 'force-dynamic';

// "/discover" = the logged-in Discover tab: the same "relevant" feed as "/"
export default function DiscoverPage() {
  return <HomeFeed view="relevant" path="/discover" />;
}