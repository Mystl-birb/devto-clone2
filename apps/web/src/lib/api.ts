import { cache } from 'react';
import { cookies } from 'next/headers';
import { initClient } from '@ts-rest/core';
import { contract } from '@devto/contract';

// For SERVER components. The browser's cookies don't travel automatically
// when the Next server calls NestJS, so we copy them into the request.
export async function serverApi() {
  const cookieHeader = (await cookies()).toString();
  return initClient(contract, {
    baseUrl: process.env.API_URL ?? 'http://localhost:4000',
    baseHeaders: { cookie: cookieHeader },
  });
}

// Who is logged in? Returns the user, or null.
// cache(): the Header AND the home page both ask this; the API is called once per request.
export const getMe = cache(async () => {
  const api = await serverApi();
  const res = await api.auth.me();
  return res.status === 200 ? res.body.user : null;
});