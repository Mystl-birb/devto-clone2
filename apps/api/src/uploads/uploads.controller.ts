import { Controller, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { contract, MAX_IMAGE_MB } from '@devto/contract';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { uploadDir } from './upload-dir';

// What multer hands us (only the parts we use)
type UploadedImage = { buffer: Buffer; originalname: string };

// The first bytes of a file say what it really is ("magic bytes"), whatever its name or the browser claims.
// Only these 4 formats: no SVG, because an SVG can carry <script> (XSS).
function imageExtension(bytes: Buffer): string | null {
  const ascii = (from: number, to: number) => bytes.subarray(from, to).toString('latin1');
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return 'gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  return null;
}

@Controller()
export class UploadsController {
  constructor(private auth: AuthService) {}

  // POST /api/image_uploads: one image in, its URL out. Used by the toolbar's image button AND the cover image.
  @TsRestHandler(contract.images.upload)
  // multer reads the "image" field of the form into memory (file.buffer); bigger than 25 MB -> 413
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_MB * 1024 * 1024, files: 1 } }))
  upload(@Req() req: Request, @UploadedFile() file: UploadedImage | undefined) {
    return tsRestHandler(contract.images.upload, async () => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { status: 401, body: { error: 'You need to sign in or sign up before continuing.' } };
      if (user.banned) return { status: 403, body: { error: 'Your account is banned' } };
      if (!file) return { status: 422, body: { error: 'Please choose an image to upload' } };

      const extension = imageExtension(file.buffer);
      if (!extension) {
        return { status: 422, body: { error: 'You are not allowed to upload this file, allowed types: png, jpg, gif, webp' } };
      }

      // a random name: nobody can guess other uploads, and two "photo.png"s never overwrite each other
      const name = `${randomUUID()}.${extension}`;
      await mkdir(uploadDir(), { recursive: true }); // like os.makedirs(..., exist_ok=True)
      await writeFile(join(uploadDir(), name), file.buffer);
      return { status: 200, body: { links: [`/api/uploads/${name}`] } }; // dev.to's answer shape: { links: [url] }
    });
  }
}