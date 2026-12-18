import { HomeFeed } from '../HomeFeed';

export const dynamic = 'force-dynamic';

// "/curated" = posts favorited by dev.to's community curators. We have no such picks -> empty state.
export default function CuratedPage() {
  return <HomeFeed view="curated" path="/curated" />;
}