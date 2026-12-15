import { initClient } from '@ts-rest/core';
import { contract } from '@devto/contract';

// For CLIENT components (code running in the browser).
// baseUrl '' = same site: /api/... goes through the Next rewrite, and the
// browser attaches our login cookie by itself.
export const browserApi = initClient(contract, { baseUrl: '' });