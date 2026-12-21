import { Controller } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { contract } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { CARD_SELECT, toCards } from '../posts/cards';

const PROFILE_POSTS = 60; // Forem StoriesController: SIGNED_OUT_RECORD_COUNT

@Controller()
export class UsersController {
  // Dependency injection: Nest sees we need PrismaService and passes it in.
  constructor(private prisma: PrismaService) {}

  @TsRestHandler(contract.users)
  handler() {
    return tsRestHandler(contract.users, {
      // SELECT COUNT(*) FROM "User", written in TypeScript
      count: async () => ({ status: 200, body: { count: await this.prisma.user.count() } }),

      // GET /api/users/:username/profile (Forem StoriesController#handle_user_index)
      profile: async ({ params }) => {
        const user = await this.prisma.user.findUnique({
          where: { username: params.username },
          select: {
            id: true, username: true, name: true, avatarUrl: true, createdAt: true,
            bio: true, location: true, websiteUrl: true, email: true, displayEmail: true,
          },
        });
        if (!user) return { status: 404, body: { message: 'User not found' } };

        // three independent queries at once (Python: asyncio.gather)
        const [postsCount, commentsCount, tagsCount, rows] = await Promise.all([
          this.prisma.post.count({ where: { authorId: user.id, published: true } }),
          // Forem: comments that still show (not deleted) on published posts
          this.prisma.comment.count({ where: { authorId: user.id, deleted: false, post: { published: true } } }),
          this.prisma.tagFollow.count({ where: { userId: user.id } }),
          // Forem: full posts only (no Quickies), newest first
          this.prisma.post.findMany({
            where: { authorId: user.id, published: true, typeOf: 'full_post' },
            orderBy: { createdAt: 'desc' },
            take: PROFILE_POSTS,
            select: CARD_SELECT,
          }),
        ]);

        return {
          status: 200,
          body: {
            username: user.username,
            name: user.name,
            avatarUrl: user.avatarUrl,
            bio: user.bio,
            location: user.location,
            websiteUrl: user.websiteUrl,
            email: user.displayEmail ? user.email : null, // private unless they ticked the box
            joinedAt: user.createdAt.toISOString(),
            postsCount,
            commentsCount,
            tagsCount,
            posts: await toCards(this.prisma, rows),
          },
        };
      },
    });
  }
}