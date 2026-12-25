import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AiModule } from './ai/ai.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ThrottlerGuard } from './common/throttler.guard.js';
import { OutfitModule } from './outfit/outfit.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    // Memuat file .env dan membuat variabel tersedia di seluruh aplikasi
    ConfigModule.forRoot({ isGlobal: true }),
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
