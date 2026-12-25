import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Throttle } from '../common/throttler.guard.js';
import { AiService } from './ai.service.js';
import { SusunOutfitDto } from './dto/susun-outfit.dto.js';

// Endpoint AI bersifat privat: wajib token JWT (pola yang sama dengan /outfit)
@UseGuards(AuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Dibatasi 5 permintaan per menit karena tiap panggilan memakai kuota AI
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(200)
  @Post('susun-outfit')
  susunOutfit(@Body() dto: SusunOutfitDto) {
    return this.aiService.susunOutfit(dto.deskripsi);
  }
}
