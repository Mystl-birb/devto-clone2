import { Controller, Req } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import type { Request } from 'express';
import { contract, type NotificationItem } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';
import { AUTH_COOKIE, AuthService } from '../auth/auth.service';
import { cleanHtml } from '../posts/clean-html';

const PAGE_SIZE = 30; // Forem NotificationsController: pages of 30
const USER = { select: { username: true, name: true, avatarUrl: true } } as const;
// hide notifications whose comment was deleted ("Comment deleted" has nothing to show)
const VISIBLE = { OR: [{ commentId: null }, { comment: { deleted: false } }] };

// Forem Comment#title: the comment as plain text, cut to 80 characters
function plainTitle(html: string) {
  const text = html
    .replace(/<[^>]*>/g, ' ') // strip tags
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
}

@Controller()
export class NotificationsController {
  constructor(
    private prisma: PrismaService,
    private auth: AuthService,
  ) {}

  // one handler for the whole "notifications" group (like UsersController), with the request for the cookie
  @TsRestHandler(contract.notifications)
  handler(@Req() req: Request) {
    const me = () => this.auth.userFromToken(req.cookies[AUTH_COOKIE]);

    return tsRestHandler(contract.notifications, {
      list: async ({ query }) => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in to see your notifications' } };
        if (query.filter === 'posts') return { status: 200, body: { notifications: [] } }; // = posts by people you follow

        const rows = await this.prisma.notification.findMany({
          where: { userId: user.id, type: query.filter === 'comments' ? 'comment' : undefined, ...VISIBLE }, // undefined = no filter
          orderBy: { notifiedAt: 'desc' },
          take: PAGE_SIZE,
          select: {
            id: true,
            type: true,
            read: true,
            notifiedAt: true,
            postId: true,
            post: { select: { title: true, slug: true, author: { select: { username: true } } } },
            comment: {
              select: {
                id: true,
                devtoIdCode: true,
                bodyHtml: true,
                createdAt: true,
                author: USER,
                parent: { select: { id: true, devtoIdCode: true, bodyHtml: true } },
              },
            },
          },
        });

        // ONE query for every reaction card on this page (not one per card)
        const reactionPostIds = rows.filter((r) => r.type === 'reaction').map((r) => r.postId);
        const reactions = reactionPostIds.length
          ? await this.prisma.reaction.findMany({
              where: { postId: { in: reactionPostIds }, category: { not: 'readinglist' }, userId: { not: user.id } },
              orderBy: { createdAt: 'desc' },
              select: { postId: true, category: true, user: USER },
            })
          : [];

        const notifications: NotificationItem[] = rows.map((row) => {
          const postPath = `/${row.post.author.username}/${row.post.slug}`;
          const pathTo = (c: { id: string; devtoIdCode: string | null }) => `${postPath}#comment-${c.devtoIdCode ?? c.id}`;

          const onPost = reactions.filter((r) => r.postId === row.postId);
          // Map keyed by username = each person once (Python: dict), Set = each category once
          const reactors = [...new Map(onPost.map((r) => [r.user.username, r.user])).values()];
          const categories = [...new Set(onPost.map((r) => r.category))];

          const c = row.comment;
          return {
            id: row.id,
            type: row.type,
            read: row.read,
            notifiedAt: row.notifiedAt.toISOString(),
            post: { title: row.post.title, path: postPath },
            comment:
              c && c.author
                ? {
                    path: pathTo(c),
                    bodyHtml: cleanHtml(c.bodyHtml),
                    createdAt: c.createdAt.toISOString(),
                    author: c.author,
                    parent: c.parent ? { title: plainTitle(c.parent.bodyHtml), path: pathTo(c.parent) } : null,
                  }
                : null,
            reactors,
            categories,
          };
        });

        return { status: 200, body: { notifications } };
      },

      count: async () => {
        const user = await me();
        if (!user) return { status: 200, body: { count: 0 } };
        const count = await this.prisma.notification.count({ where: { userId: user.id, read: false, ...VISIBLE } });
        return { status: 200, body: { count } };
      },

      read: async () => {
        const user = await me();
        if (!user) return { status: 401, body: { message: 'Log in first' } };
        // one UPDATE ... WHERE for all of them
        await this.prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
        return { status: 200, body: { ok: true } };
      },
    });
  }
}