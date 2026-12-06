import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export interface PayloadJwt {
  sub: number; // id pengguna
  email: string;
}
export type RequestPengguna = Request & { user: PayloadJwt };

// Guard: menolak (401) request tanpa token Bearer atau dengan token tidak valid / kedaluwarsa
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestPengguna>();

    // Header yang diharapkan: Authorization: Bearer <token>
    const [jenis, token] = request.headers.authorization?.split(' ') ?? [];
    if (jenis !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token tidak ditemukan');
    }

    try {
      // verifyAsync memeriksa tanda tangan dan masa berlaku token
      request.user = await this.jwtService.verifyAsync<PayloadJwt>(token);
    } catch {
      throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa');
    }
    return true;
  }
}
