import { CUTTING, KATEGORI, TIER, VIBE } from '../outfit/outfit.constants.js';

export const PLATFORM = ['Tokopedia', 'Shopee', 'TikTokShop', 'Zara', 'Uniqlo', "Levi's"];

export interface ItemDraf {
  nama: string;
  platform: string;
}

export interface DrafOutfit {
  nama: string;
  vibe: string;
  kategori: string;
  cutting: string;
  tier: string;
  items: ItemDraf[];
}

export interface HasilNormalisasi {
  draf: DrafOutfit;
  peringatan: string[]; // catatan bagian mana yang memakai nilai bawaan
}

const MAKS_ITEM = 8;

// Membuang karakter kontrol dan tanda < > (cegah tag HTML), merapikan spasi, membatasi panjang
function bersihkan(teks: unknown, maks: number): string {
  if (typeof teks !== 'string') return '';
  return teks
    .replace(/[\p{Cc}<>]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maks);
}

// Nilai harus persis salah satu pilihan yang diizinkan (huruf besar/kecil dimaafkan)
function pilih(
  nilai: unknown,
  daftar: string[],
  bawaan: string,
  label: string,
  peringatan: string[],
): string {
  if (typeof nilai === 'string') {
    const cocok = daftar.find((d) => d.toLowerCase() === nilai.trim().toLowerCase());
    if (cocok) return cocok;
  }
  peringatan.push(`${label} dari AI tidak valid, diganti "${bawaan}"`);
  return bawaan;
}

/**
 * Memvalidasi ulang SEMUA field hasil model. Apa pun yang tidak sesuai format
 * diganti nilai bawaan, sehingga keluarannya selalu bentuk yang valid.
 * Balasan mentah model tidak pernah diteruskan ke frontend.
 */
export function normalisasiDraf(mentah: unknown): HasilNormalisasi {
  const peringatan: string[] = [];
  const data =
    typeof mentah === 'object' && mentah !== null && !Array.isArray(mentah)
      ? (mentah as Record<string, unknown>)
      : {};

  if (Object.keys(data).length === 0) {
    peringatan.push('Balasan AI tidak dapat dibaca, kolom diisi nilai bawaan');
  }

  let nama = bersihkan(data.nama, 60);
  if (nama.length < 3) {
    nama = 'Outfit Rekomendasi AI';
    peringatan.push('Nama outfit dari AI tidak valid, diganti nama bawaan');
  }

  const vibe = pilih(data.vibe, VIBE, 'Kasual', 'Vibe', peringatan);
  const kategori = pilih(data.kategori, KATEGORI, 'Atasan & Bawahan', 'Kategori', peringatan);
  const cutting = pilih(data.cutting, CUTTING, 'Regular', 'Cutting', peringatan);
  const tier = pilih(data.tier, TIER, 'Casual', 'Tier', peringatan);

  const platformBawaan = tier === 'Higher' ? 'Uniqlo' : 'Shopee';
  const items: ItemDraf[] = [];

  if (Array.isArray(data.items)) {
    for (const mentahItem of data.items) {
      if (items.length >= MAKS_ITEM) break;
      if (typeof mentahItem !== 'object' || mentahItem === null) continue;

      const it = mentahItem as Record<string, unknown>;
      const namaItem = bersihkan(it.nama, 60);
      if (namaItem === '') continue;

      const platformCocok = PLATFORM.find(
        (p) =>
          typeof it.platform === 'string' &&
          p.toLowerCase() === it.platform.trim().toLowerCase(),
      );
      items.push({ nama: namaItem, platform: platformCocok ?? platformBawaan });
    }
  }
  if (items.length === 0) {
    peringatan.push('AI tidak memberi daftar item yang valid, isi daftar item secara manual');
  }

  return { draf: { nama, vibe, kategori, cutting, tier, items }, peringatan };
}
