import { CreateOutfitDto } from './dto/create-outfit.dto.js';

// Data awal: dimasukkan otomatis HANYA jika tabel Outfit masih kosong.
// Urutan dibalik agar "Urban Monochrome" mendapat id terbesar dan tampil paling atas.
export const OUTFIT_AWAL: CreateOutfitDto[] = [
  {
    nama: 'Boardroom Classic',
    vibe: 'Formal',
    kategori: 'Outer & Bawahan',
    cutting: 'Slim Fit',
    tier: 'Higher',
    gambar: '/img/img 3.jpg',
    items: [
      { nama: 'Blazer hitam slim fit', platform: 'Zara', dimiliki: true },
      { nama: "Celana chino navy", platform: "Levi's", dimiliki: true },
      { nama: 'Kemeja putih', platform: 'Uniqlo', dimiliki: true },
    ],
  },
  {
    nama: 'Weekend Minimalist',
    vibe: 'Kasual',
    kategori: 'Dress',
    cutting: 'Regular',
    tier: 'Higher',
    gambar: '/img/img 2.jpg',
    items: [
      { nama: 'Dress linen putih', platform: 'Uniqlo', dimiliki: false },
      { nama: 'Flat shoes krem', platform: 'Zara', dimiliki: false },
      { nama: 'Tote bag kanvas', platform: 'Zara', dimiliki: false },
    ],
  },
  {
    nama: 'Urban Monochrome',
    vibe: 'Streetwear',
    kategori: 'Atasan & Bawahan',
    cutting: 'Oversized',
    tier: 'Casual',
    gambar: '/img/img 1.jpg',
    targetBeli: '2026-12-15',
    items: [
      { nama: 'Hoodie oversized hitam', platform: 'Tokopedia', dimiliki: true },
      { nama: 'Celana cargo abu-abu', platform: 'Shopee', dimiliki: true },
      { nama: 'Sneakers putih', platform: 'TikTokShop', dimiliki: false },
      { nama: 'Tas selempang hitam', platform: 'Shopee', dimiliki: false },
    ],
  },
];
