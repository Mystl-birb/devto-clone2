import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { uploadDir } from './uploads/upload-dir';

// Entry point: build the app from the root module and start listening
async function bootstrap() {
  // <NestExpressApplication> = "this app runs on Express", which unlocks useStaticAssets below
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(cookieParser()); // turns the Cookie header into req.cookies
  // GET /api/uploads/<name> sends the saved file as-is (like Django's MEDIA_URL / MEDIA_ROOT)
  app.useStaticAssets(uploadDir(), {
    prefix: '/api/uploads/',
    maxAge: '365d', // names are random and never reused, so browsers may keep them forever
    immutable: true,
    // "don't guess the type": a file is only ever shown as what its extension says (png, jpg, ...)
    setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
  });
  const port = process.env.PORT ?? 4000; // Railway gives us PORT; on your computer it's 4000
  await app.listen(port);
  console.log(`API running on port ${port}`);
}
bootstrap();