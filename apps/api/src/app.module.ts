import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { UsersController } from './users/users.controller';
import { AuthModule } from './auth/auth.module';
import { PostsController } from './posts/posts.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // loads .env into process.env
    PrismaModule,
    AuthModule,
  ],
  controllers: [HealthController, UsersController, PostsController],
})
export class AppModule {}