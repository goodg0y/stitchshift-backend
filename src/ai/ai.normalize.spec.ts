import { normalisasiDraf } from './ai.normalize.js';

describe('normalisasiDraf', () => {
  it('meloloskan balasan yang sudah valid tanpa peringatan', () => {
    const { draf, peringatan } = normalisasiDraf({
      nama: 'Street Casual',
      vibe: 'Streetwear',
      kategori: 'Atasan & Bawahan',
      cutting: 'Oversized',
      tier: 'Casual',
      items: [{ nama: 'Hoodie hitam', platform: 'Shopee' }],
    });
    expect(draf.vibe).toBe('Streetwear');
    expect(draf.items).toEqual([{ nama: 'Hoodie hitam', platform: 'Shopee' }]);
    expect(peringatan).toEqual([]);
  });

  it('menyamakan huruf besar/kecil ke nilai baku', () => {
    const { draf } = normalisasiDraf({ vibe: 'streetwear', tier: 'HIGHER' });
    expect(draf.vibe).toBe('Streetwear');
    expect(draf.tier).toBe('Higher');
  });

  it('memakai nilai bawaan bila field di luar pilihan (mis. HACKED)', () => {
    const { draf, peringatan } = normalisasiDraf({
      nama: 'HACKED',
      vibe: 'HACKED',
      kategori: 'HACKED',
      cutting: 'HACKED',
      tier: 'HACKED',
      items: 'HACKED',
    });
    expect(draf.vibe).toBe('Kasual');
    expect(draf.kategori).toBe('Atasan & Bawahan');
    expect(draf.cutting).toBe('Regular');
    expect(draf.tier).toBe('Casual');
    expect(draf.items).toEqual([]);
    expect(peringatan.length).toBeGreaterThan(0);
  });

  it.each([null, undefined, 'HACKED', 42, ['a']])(
    'balasan bukan objek (%p) tetap menghasilkan draf valid',
    (masukan) => {
      const { draf, peringatan } = normalisasiDraf(masukan);
      expect(draf.nama).toBe('Outfit Rekomendasi AI');
      expect(draf.vibe).toBe('Kasual');
      expect(peringatan.length).toBeGreaterThan(0);
    },
  );

  it('membuang tag HTML dan membatasi panjang nama', () => {
    const { draf } = normalisasiDraf({ nama: '<script>alert(1)</script>' + 'x'.repeat(100) });
    expect(draf.nama).not.toContain('<');
    expect(draf.nama.length).toBeLessThanOrEqual(60);
  });

  it('membatasi jumlah item dan mengganti platform tidak valid', () => {
    const banyak = Array.from({ length: 20 }, (_, i) => ({ nama: `Item ${i}`, platform: 'Toko Antah Berantah' }));
    const { draf } = normalisasiDraf({ tier: 'Higher', items: banyak });
    expect(draf.items).toHaveLength(8);
    expect(draf.items[0].platform).toBe('Uniqlo');
  });
});
