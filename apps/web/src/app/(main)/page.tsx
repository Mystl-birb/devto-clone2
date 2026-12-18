import { HomeFeed } from './HomeFeed';

export const dynamic = 'force-dynamic'; // render on every request, not once at build

// "/" = the Relevant tab (like dev.to's home page)
export default function HomePage() {
  return <HomeFeed view="relevant" path="/" />;
}