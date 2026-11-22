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

## Screenshot
Tempel di `docs/screenshots/`.
