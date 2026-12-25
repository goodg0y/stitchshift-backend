import 'dotenv/config'; // muat .env saat lokal (di production variabel dari dashboard hosting)
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import type { RequestHandler } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Di hosting (Render) aplikasi berada di belakang reverse proxy. Tanpa ini, rate limiting
  // melihat semua pengunjung sebagai satu IP (alamat proxy) dan membatasi mereka bersama-sama.
  app.set('trust proxy', 1);

  // Helmet: memasang security header (kompatibel dengan ESM dan CJS type resolution)
  const helmetMiddleware = (
    typeof helmet === 'function'
      ? helmet
      : (helmet as unknown as { default: () => RequestHandler }).default
  ) as () => RequestHandler;
  app.use(helmetMiddleware());

  // ValidationPipe global: semua DTO otomatis divalidasi oleh class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // buang properti yang tidak ada di DTO
      forbidNonWhitelisted: true, // tolak request yang membawa properti asing
      transform: true, // ubah payload menjadi instance DTO
    }),
  );

  // CORS: asal frontend yang diizinkan dibaca dari environment variable FRONTEND_URL
  // (boleh lebih dari satu, dipisah koma, TANPA garis miring di akhir).
  const asalDiizinkan = (
    process.env.FRONTEND_URL ?? 'http://localhost:5173,http://localhost:4173'
  )
    .split(',')
    .map((asal) => asal.trim())
    .filter(Boolean);
  app.enableCors({ origin: asalDiizinkan });

  // PORT diberikan oleh platform hosting; 0.0.0.0 agar bisa dijangkau dari luar container
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
}
bootstrap();
