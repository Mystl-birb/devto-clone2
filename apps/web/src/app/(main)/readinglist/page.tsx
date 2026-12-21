import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { serverApi } from '../../../lib/api';
import { ReadingList } from './ReadingList';

export const metadata: Metadata = { title: 'Reading List - DEV Community' };

export default async function ReadingListPage() {
  const api = await serverApi();
  const res = await api.readingList.list();
  if (res.status !== 200) redirect('/login'); // logged out
  return <ReadingList posts={res.body.posts} />;
}