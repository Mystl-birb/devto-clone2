import { Controller } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { contract } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';

const PAGE_SIZE = 20;

@Controller()
export class PostsController {
  constructor(private prisma: PrismaService) {}

  @TsRestHandler(contract.posts.list)
  list() {
    return tsRestHandler(contract.posts.list, async ({ query }) => {
      const posts = await this.prisma.post.findMany({
        orderBy: { createdAt: 'desc' }, // newest first
        skip: (query.page - 1) * PAGE_SIZE, // page 1 skips 0, page 2 skips 20...
        take: PAGE_SIZE + 1, // ask for 1 extra: if it exists, there is a next page
        include: { author: true }, // also load the User row for each post (a JOIN)
      });

      const hasMore = posts.length > PAGE_SIZE;
      const pagePosts = posts.slice(0, PAGE_SIZE);

      return {
        status: 200,
        body: {
          hasMore,
          // only send what the card needs (never the author's email!)
          posts: pagePosts.map((p) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            tags: p.tags,
            coverImageUrl: p.coverImageUrl,
            readingTime: p.readingTime,
            createdAt: p.createdAt.toISOString(),
            author: {
              username: p.author.username,
              name: p.author.name,
              avatarUrl: p.author.avatarUrl,
            },
          })),
        },
      };
    });
  }
}