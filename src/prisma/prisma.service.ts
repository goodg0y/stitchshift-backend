import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

// PrismaService = PrismaClient yang dikelola Nest (provider).
// Prisma 7 butuh driver adapter untuk terhubung ke PostgreSQL.
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL as string,
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect(); // sambung ke database saat aplikasi mulai
  }

  async onModuleDestroy() {
    await this.$disconnect(); // putus koneksi saat aplikasi berhenti
  }
}
