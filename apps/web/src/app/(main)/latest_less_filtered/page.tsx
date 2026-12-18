import { HomeFeed } from '../HomeFeed';

export const dynamic = 'force-dynamic';

// "/latest_less_filtered" = the "..." menu's "Latest (Less filtered)". We never filter Latest, so it's the same list.
export default function LatestLessFilteredPage() {
  return <HomeFeed view="latest" path="/latest_less_filtered" />;
}