'use client';

import { useMutation } from '@tanstack/react-query';
import { MAX_IMAGE_MB } from '@devto/contract';
import { browserApi } from '../../lib/browserApi';

// dev.to's checks before uploading (validateFileInputs.js), same order, same words.
// Returns what's wrong, or null when the file is fine.
export function checkImage(file: File): string | null {
  const type = file.type.split('/')[0]; // "image/png" -> "image"
  const mb = (file.size / (1024 * 1024)).toFixed(2); // "3.14"
  if (Number(mb) > MAX_IMAGE_MB) return `File size too large (${mb} MB). The limit is ${MAX_IMAGE_MB} MB.`;
  if (type !== 'image') return `Invalid file format${type ? ` (${type})` : ''}. Only image files are permitted.`;
  if (file.name.length > 250) return "File name is too long. It can't be longer than 250 characters.";
  return null;
}

// Sends one image to POST /api/image_uploads and gives back its URL.
// signal: lets the toolbar's "Cancel upload" stop the request halfway (AbortController).
export function useImageUpload() {
  return useMutation({
    mutationFn: async ({ file, signal }: { file: File; signal?: AbortSignal }) => {
      const res = await browserApi.images.upload({ body: { image: file }, fetchOptions: { signal } });
      if (res.status === 200) return res.body.links[0];
      if (res.status === 401 || res.status === 403 || res.status === 422) throw new Error(res.body.error);
      throw new Error('An error occurred, please try again later'); // dev.to's generic message
    },
  });
}