import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

// Entry point: build the app from the root module and start listening
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser()); // turns the Cookie header into req.cookies
  await app.listen(4000);
  console.log('API running on http://localhost:4000');
}
bootstrap();