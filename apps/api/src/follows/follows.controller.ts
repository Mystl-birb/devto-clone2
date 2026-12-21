import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';

@Controller()
export class FollowsController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.follows)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.follows, {
      status: async ({ params }) => {
        const [user, other] = await Promise.all([
          me(),
          this.prisma.user.findUnique({ where: { username: params.username }, select: { id: true } }),
        ]);
        if (!other) return { status: 404, body: { message: 'User not found' } };
        if (!user) return { status: 200, body: { following: false, followsMe: false } }; // logged out

        const [following, followsMe] = await Promise.all([
          this.prisma.follow.count({ where: { followerId: user.id, followedId: other.id } }),
          this.prisma.follow.count({ where: { followerId: other.id, followedId: user.id } }),
        ]);
        return { status: 200, body: { following: following > 0, followsMe: followsMe > 0 } };
      },

      update: async ({ body }) => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to follow people' } };
        if (user.banned) return { status: 403, body: { message: 'Your account is banned' } };

        const other = await this.prisma.user.findUnique({ where: { username: body.username }, select: { id: true } });
        if (!other) return { status: 404, body: { message: 'User not found' } };
        if (other.id === user.id) return { status: 422, body: { message: "You can't follow yourself" } };

        const pair = { followerId: user.id, followedId: other.id };
        if (body.verb === 'follow') {
          // upsert = "create it, or leave the existing row alone": sending it twice is harmless
          await this.prisma.follow.upsert({ where: { followerId_followedId: pair }, create: pair, update: {} });
        } else {
          await this.prisma.follow.deleteMany({ where: pair }); // deleteMany doesn't fail when there is no row
        }
        return { status: 200, body: { following: body.verb === 'follow' } };
      },
    });
  }
}