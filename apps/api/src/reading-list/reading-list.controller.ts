import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { CARD_SELECT, toCards } from '../posts/cards';

const MAX_POSTS = 100; // Forem Search::ReadingList::MAX_PER_PAGE

@Controller()
export class ReadingListController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.readingList)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.readingList, {
      list: async () => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your reading list' } };

        // start from the reactions (they know WHEN you saved), and load each one's post with it
        const saves = await this.prisma.reaction.findMany({
          where: { userId: user.id, category: 'readinglist', post: { published: true } },
          orderBy: { createdAt: 'desc' },
          take: MAX_POSTS,
          select: { post: { select: CARD_SELECT } },
        });
        return { status: 200, body: { posts: await toCards(this.prisma, saves.map((s) => s.post)) } };
      },

      ids: async () => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to save posts' } };
        const saves = await this.prisma.reaction.findMany({
          where: { userId: user.id, category: 'readinglist' },
          select: { postId: true },
        });
        return { status: 200, body: { username: user.username, postIds: saves.map((s) => s.postId) } };
      },
    });
  }
}