import { notFound } from 'next/navigation';
import { TopPeriodSchema } from '@devto/contract';
import { HomeFeed } from '../../HomeFeed';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ period: string }> };

// "/top/week", "/top/month", "/top/year", "/top/infinity" = most reactions in that time range
export default async function TopPage({ params }: Props) {
  const { period } = await params;
  const parsed = TopPeriodSchema.safeParse(period); // "/top/banana" -> not one of the 4 -> 404
  if (!parsed.success) notFound();
  return <HomeFeed view="top" period={parsed.data} path={`/top/${parsed.data}`} />;
}