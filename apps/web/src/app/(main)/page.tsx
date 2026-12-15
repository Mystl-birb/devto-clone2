import { initClient } from '@ts-rest/core';
import { contract } from '@devto/contract';

const api = initClient(contract, { baseUrl: process.env.API_URL ?? 'http://localhost:4000' });

export const dynamic = 'force-dynamic'; // render on every request, not once at build

export default async function HomePage() {
  const res = await api.health.check();
  return <p>API status: {res.status === 200 && res.body.ok ? 'online ✅' : 'offline ❌'}</p>;
}