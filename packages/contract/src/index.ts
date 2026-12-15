import { initContract } from '@ts-rest/core';
import { z } from 'zod';

// What the website is allowed to know about the logged-in user
// (no email, no googleId: only what the UI needs)
export const MeSchema = z.object({
  id: z.string(),
  username: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  role: z.enum(['USER', 'ADMIN']),
});

const c = initContract();

// Our whole API, described in one place.
export const contract = c.router(
  {
    health: {
      check: {
        method: 'GET',
        path: '/health',
        responses: { 200: z.object({ ok: z.boolean(), time: z.string() }) },
      },
    },
    users: {
      count: {
        method: 'GET',
        path: '/users/count',
        responses: { 200: z.object({ count: z.number() }) },
      },
    },
    auth: {
      me: {
        method: 'GET',
        path: '/auth/me',
        responses: { 200: z.object({ user: MeSchema.nullable() }) }, // null = not logged in
      },
      logout: {
        method: 'POST',
        path: '/auth/logout',
        body: z.object({}),
        responses: { 200: z.object({ ok: z.boolean() }) },
      },
      devLogin: {
        method: 'POST',
        path: '/auth/dev-login',
        body: z.object({ email: z.string().email() }),
        responses: {
          200: z.object({ ok: z.boolean() }),
          403: z.object({ message: z.string() }),
        },
      },
    },
  },
  { pathPrefix: '/api' }, // every path starts with /api
);

