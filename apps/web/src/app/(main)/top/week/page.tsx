import { HomeFeed } from '../../HomeFeed';

export const dynamic = 'force-dynamic';

// "/top/week" = most reactions in the last 7 days (dev.to also has month/year; we only do week)
export default function TopWeekPage() {
  return <HomeFeed sort="top" />;
}