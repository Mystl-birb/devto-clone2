import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

// Entry point: build the app from the root module and start listening
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser()); // turns the Cookie header into req.cookies
  const port = process.env.PORT ?? 4000; // Railway gives us PORT; on your computer it's 4000
  await app.listen(port);
  console.log(`API running on port ${port}`);
}
bootstrap();