import { join } from 'node:path';

// The folder uploaded images are saved in.
// Railway: the volume's folder (set UPLOAD_DIR=/data/uploads), so files survive redeploys.
// Your PC: apps/api/uploads (the API runs from apps/api, so that's process.cwd()).
export function uploadDir() {
  return process.env.UPLOAD_DIR ?? join(process.cwd(), 'uploads');
}