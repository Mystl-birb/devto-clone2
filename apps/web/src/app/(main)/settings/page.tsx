import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { serverApi } from '../../../lib/api';
import { SettingsPage } from './SettingsPage';

export const metadata: Metadata = { title: 'Profile · Settings - DEV Community' };

export default async function Page() {
  const api = await serverApi();
  const res = await api.settings.get();
  if (res.status !== 200) redirect('/login'); // logged out
  return <SettingsPage settings={res.body} />;
}