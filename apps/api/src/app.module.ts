import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';

// A module groups related controllers and services. This is the root module.
@Module({
  controllers: [HealthController],
})
export class AppModule {}