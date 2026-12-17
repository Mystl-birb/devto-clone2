import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { UsersController } from './users/users.controller';
import { AuthModule } from './auth/auth.module';
import { PostsController } from './posts/posts.controller';
import { ImportModule } from './import/import.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // loads .env into process.env
    ScheduleModule.forRoot(), // turns on @Cron: Nest starts the timers when the app starts
    PrismaModule,
    AuthModule,
    ImportModule, // the hourly dev.to import
  ],
  controllers: [HealthController, UsersController, PostsController],
})
export class AppModule {}