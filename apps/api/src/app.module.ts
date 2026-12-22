import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { UsersController } from './users/users.controller';
import { AuthModule } from './auth/auth.module';
import { PostsController } from './posts/posts.controller';
import { ImportModule } from './import/import.module';
import { ReactionsController } from './reactions/reactions.controller';
import { UploadsController } from './uploads/uploads.controller';
import { CommentsController } from './comments/comments.controller';
import { NotificationsController } from './notifications/notifications.controller';
import { SettingsController } from './settings/settings.controller';
import { ReadingListController } from './reading-list/reading-list.controller';
import { DashboardController } from './dashboard/dashboard.controller';
import { FollowsController } from './follows/follows.controller';
import { TagsController } from './tags/tags.controller';
import { SearchController } from './search/search.controller';
import { ModerationController } from './moderation/moderation.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // loads .env into process.env
    ScheduleModule.forRoot(), // turns on @Cron: Nest starts the timers when the app starts
    PrismaModule,
    AuthModule,
    ImportModule, // the hourly dev.to import
  ],
    controllers: [HealthController, UsersController, PostsController, ReactionsController, UploadsController, CommentsController, NotificationsController, SettingsController, ReadingListController, DashboardController, FollowsController, TagsController, SearchController, ModerationController],
})
export class AppModule {}