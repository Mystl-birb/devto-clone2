import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DevtoImportService } from './devto-import.service';

// "pnpm import:devto": run ONE import right now, without waiting for the hourly cron.
async function main() {
  // the whole app, but WITHOUT the web server: just the services
  const app = await NestFactory.createApplicationContext(AppModule);
  await app.get(DevtoImportService).run();
  await app.close(); // close the database connection and stop the timers, so the command exits
}
main();