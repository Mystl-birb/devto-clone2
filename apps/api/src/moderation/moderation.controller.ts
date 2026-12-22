import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';

// Forem config/locales/controllers/admin/en.yml: the snackbar texts
const updated = (username: string) => `Success! ${username} has been updated.`;
const UNPUBLISHED_ALL = 'Posts are being unpublished in the background. The job will complete soon.';

@Controller()
export class ModerationController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  @TsRestHandler(contract.moderation)
  handler(@Req() req: Request) {
    // Every route is for admins only. Gives back { user }, or { denied } = the answer to send instead
    const adminOnly = async () => {
      const user = await this.auth.userFromToken(req.cookies[AUTH_COOKIE]);
      if (!user) return { denied: { status: 401, body: { message: 'Log in to moderate' } } as const };
      if (user.role !== 'ADMIN' || user.banned) {
        return { denied: { status: 403, body: { message: 'Only admins can moderate' } } as const };
      }
      return { user };
    };
    const findUser = (username: string) =>
      this.prisma.user.findUnique({ where: { username }, select: { id: true, username: true } });

    return tsRestHandler(contract.moderation, {
      panel: async ({ params }) => {
        const check = await adminOnly();
        if (check.denied) return check.denied; // has a value = not allowed: send that answer

        const post = await this.prisma.post.findUnique({
          where: { id: params.id },
          select: { published: true, author: { select: { username: true, name: true, banned: true } } },
        });
        if (!post) return { status: 404, body: { message: 'Post not found' } };
        return {
          status: 200,
          body: {
            published: post.published,
            author: { username: post.author.username, name: post.author.name, suspended: post.author.banned },
          },
        };
      },

      // Forem Articles::Unpublish: published -> false (the author can still see it and publish it again)
      unpublishPost: async ({ params }) => {
        const check = await adminOnly();
        if (check.denied) return check.denied; // has a value = not allowed: send that answer

        const post = await this.prisma.post.findUnique({
          where: { id: params.id },
          select: { id: true, slug: true, author: { select: { username: true } } },
        });
        if (!post) return { status: 404, body: { message: 'Post not found' } };

        await this.prisma.post.update({ where: { id: post.id }, data: { published: false } });
        return { status: 200, body: { path: `/${post.author.username}/${post.slug}` } };
      },

      // Forem user_status "Suspended" / "Good standing". Ours = the banned flag every write route already checks.
      // The note is required like on dev.to, but we have no table to keep it in.
      userStatus: async ({ params, body }) => {
        const check = await adminOnly();
        if (check.denied) return check.denied; // has a value = not allowed: send that answer

        const target = await findUser(params.username);
        if (!target) return { status: 404, body: { message: 'User not found' } };
        if (target.id === check.user.id) return { status: 403, body: { message: "You can't moderate yourself" } };

        await this.prisma.user.update({ where: { id: target.id }, data: { banned: body.status === 'suspended' } });
        return { status: 200, body: { message: updated(target.username) } };
      },

      // Forem Moderator::UnpublishAllArticles: every published post -> draft, every comment -> "deleted".
      // Both can be undone, which is why nothing is really deleted.
      unpublishAll: async ({ params }) => {
        const check = await adminOnly();
        if (check.denied) return check.denied; // has a value = not allowed: send that answer

        const target = await findUser(params.username);
        if (!target) return { status: 404, body: { message: 'User not found' } };
        if (target.id === check.user.id) return { status: 403, body: { message: "You can't moderate yourself" } };

        // how many of their comments each post loses, so the "12 comments" on cards stays right
        const lost = await this.prisma.comment.groupBy({
          by: ['postId'],
          where: { authorId: target.id, deleted: false },
          _count: { _all: true },
        });
        // all or nothing: if one step fails, none of them happen
        await this.prisma.$transaction([
          this.prisma.post.updateMany({ where: { authorId: target.id, published: true }, data: { published: false } }),
          this.prisma.comment.updateMany({ where: { authorId: target.id, deleted: false }, data: { deleted: true } }),
          ...lost.map((g) =>
            this.prisma.post.update({ where: { id: g.postId }, data: { commentsCount: { decrement: g._count._all } } }),
          ),
        ]);
        return { status: 200, body: { message: UNPUBLISHED_ALL } };
      },
    });
  }
}