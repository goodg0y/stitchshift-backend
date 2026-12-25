# StitchShift Backend

Backend NestJS untuk aplikasi **StitchShift**, asisten mix and match pakaian dan pelacak target belanja fashion.
Data disimpan permanen di **PostgreSQL** memakai **Prisma ORM**.

## Model data (`prisma/schema.prisma`)
- `Outfit`: nama, vibe, kategori, cutting, tier, gambar, targetBeli, dibuatPada
- `ItemOutfit`: nama, platform, dimiliki, urutan (relasi banyak item ke satu outfit, hapus outfit = hapus itemnya)

## Menjalankan
```bash
npm install
cp .env.example .env        # lalu isi password PostgreSQL
npx prisma migrate dev --name init
npx prisma generate
npm run start:dev
```
Server: http://localhost:3000

## Endpoint
| Method | URL | Fungsi |
|---|---|---|
| POST | `/outfit` | Tambah outfit |
| GET | `/outfit` | Semua outfit (filter opsional `?vibe=` dan `?tier=`) |
| GET | `/outfit/statistik` | Statistik (count dan groupBy) |
| GET | `/outfit/:id` | Satu outfit |
| PATCH | `/outfit/:id` | Ubah outfit |
| DELETE | `/outfit/:id` | Hapus outfit |

Pengujian: buka `api.http` dengan ekstensi REST Client.

## Autentikasi dan keamanan (Tugas 11)
- `POST /auth/register` dan `POST /auth/login` (password di-hash dengan bcrypt, login mengembalikan `accessToken` JWT)
- Semua endpoint `/outfit` dilindungi `AuthGuard`: tanpa token atau token tidak valid dijawab **401**
- `helmet` memasang security header, `@nestjs/throttler` membatasi request (login maksimal 5 per menit, dijawab **429**)
- Variabel `.env` yang dibutuhkan: `DATABASE_URL` dan `JWT_SECRET`

## Deployment (Tugas 14)
- Backend: Render Web Service. Database: Neon (PostgreSQL terkelola).
- Build command: `npm install --include=dev && npx prisma generate && npm run build && npx prisma migrate deploy`
- Start command: `npm run start:prod`
- Environment variable: `DATABASE_URL`, `JWT_SECRET`, `GROQ_API_KEY`, `GROQ_MODEL`, `FRONTEND_URL`, `NODE_VERSION`
- Di production migrasi memakai `prisma migrate deploy` (bukan `migrate dev`).

## Screenshot
Lihat folder `docs/screenshots/`.
