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
export async function getMe() {
  const api = await serverApi();
  const res = await api.auth.me();
  return res.status === 200 ? res.body.user : null;
}