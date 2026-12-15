import { initContract } from '@ts-rest/core';
import { z } from 'zod';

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
  },
  { pathPrefix: '/api' }, // every path starts with /api
);