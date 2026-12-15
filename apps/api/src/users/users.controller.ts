import { Controller } from '@nestjs/common';
import { TsRestHandler, tsRestHandler } from '@ts-rest/nest';
import { contract } from '@devto/contract';
import { PrismaService } from '../prisma/prisma.service';

@Controller()
export class UsersController {
  // Dependency injection: Nest sees we need PrismaService and passes it in.
  constructor(private prisma: PrismaService) {}

  @TsRestHandler(contract.users)
  handler() {
    return tsRestHandler(contract.users, {
      // SELECT COUNT(*) FROM "User", written in TypeScript
      count: async () => ({ status: 200, body: { count: await this.prisma.user.count() } }),
    });
  }
}