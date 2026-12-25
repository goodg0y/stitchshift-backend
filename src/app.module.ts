import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AiModule } from './ai/ai.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { OutfitModule } from './outfit/outfit.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    // Memuat file .env dan membuat variabel tersedia di seluruh aplikasi
    ConfigModule.forRoot({ isGlobal: true }),
    // Batas umum: 60 request per menit per IP untuk semua endpoint
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 60 }]),
    PrismaModule,
    AuthModule,
    OutfitModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard }, // rate limiting aktif global
  ],
})
export class AppModule {}
