import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { serverApi } from '../../../../lib/api';

export const metadata: Metadata = { title: 'Series - DEV Community' };

// dev.to's series page. Our posts can't be put in a series yet, so it's always the empty version.
export default async function SeriesPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const api = await serverApi();
  const res = await api.users.profile({ params: { username } });
  if (res.status !== 200) notFound();

  return (
    <div className="series-page">
      <h1>{res.body.name}&apos;s Series</h1>
      <p>This user doesn&apos;t have any series</p>
    </div>
  );
}