import 'dotenv/config'; // muat DATABASE_URL dari file .env (harus paling atas)
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Helmet: memasang security header (X-Content-Type-Options, CSP, dll.)
  app.use(helmet());

  // ValidationPipe global: semua DTO otomatis divalidasi oleh class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // buang properti yang tidak ada di DTO
      forbidNonWhitelisted: true, // tolak request yang membawa properti asing
      transform: true, // ubah payload menjadi instance DTO
    }),
  );

  // Izinkan frontend React (Vite) memanggil backend ini dari browser
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:4173'], // dev dan preview build
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
