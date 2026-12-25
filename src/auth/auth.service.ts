import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const PUTARAN_HASH = 10; // cost factor bcrypt

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    const sudahAda = await this.prisma.user.findUnique({ where: { email } });
    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    // Password di-hash dengan bcrypt sebelum disimpan, plaintext tidak pernah masuk database
    const passwordHash = await hash(dto.password, PUTARAN_HASH);

    return this.prisma.user.create({
      data: { nama: dto.nama.trim(), email, password: passwordHash },
      select: { id: true, nama: true, email: true }, // hash tidak ikut dikembalikan
    });
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Pesan sama untuk "email tidak ada" dan "password salah" agar penyerang tidak bisa menebak email terdaftar
    const cocok = user ? await compare(dto.password, user.password) : false;
    if (!user || !cocok) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return {
      accessToken,
      user: { id: user.id, nama: user.nama, email: user.email },
    };
  }
}
