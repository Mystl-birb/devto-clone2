import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// A "provider": Nest creates ONE instance and gives it to every class that asks for it.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  // runs once when the app starts: open the database connection
  async onModuleInit() {
    await this.$connect();
  }
}