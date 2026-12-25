import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '../common/throttler.guard.js';
import { AuthGuard } from './auth.guard.js';
import type { RequestPengguna } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Rate limiting khusus login: maksimal 5 percobaan per menit per IP (lebih ketat dari endpoint lain)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(200)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // Endpoint privat sederhana untuk menguji token
  @UseGuards(AuthGuard)
  @Get('profile')
  profile(@Req() req: RequestPengguna) {
    return req.user;
  }
}
