import { HomeFeed } from '../HomeFeed';

export const dynamic = 'force-dynamic';

// "/latest" = newest posts first
export default function LatestPage() {
  return <HomeFeed view="latest" path="/latest" />;
}