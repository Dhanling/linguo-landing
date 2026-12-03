import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadDekSiswa } from './dekSilabusSiswa';

afterEach(() => vi.unstubAllGlobals());

describe('cover dek PTE siap pakai', () => {
  it('melengkapi cover 16 sesi tanpa mengubah materi slide', async () => {
    const sesi = Object.fromEntries(Array.from({ length: 16 }, (_, i) => [i + 1, [
      { type: 'title', heading: `Sesi ${i + 1}`, note: 'Catatan materi tetap tersedia' },
      { type: 'points', heading: 'Tujuan', points: ['Latihan PTE'] },
    ]]));
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(sesi), { headers: { 'content-type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);
    const dek = await loadDekSiswa('pte', 'B1.1');
    expect(fetchMock).toHaveBeenCalledWith('https://teach.linguo.id/dek-siswa/pte-b1-1.json', { cache: 'no-cache' });
    for (let n = 1; n <= 16; n++) {
      expect(dek?.[n][0].cover).toBe(`/slide-cover/pte-b1-1-minimal-v1/sesi-${n}.webp`);
      expect(dek?.[n][0].note).toBe('Catatan materi tetap tersedia');
      expect(dek?.[n][1].cover).toBeUndefined();
      expect(dek?.[n][1].points).toEqual(['Latihan PTE']);
    }
  });
  it('mempertahankan cover tahap PTE lainnya', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ 1: [{ type: 'title', heading: 'Sesi 1', cover: '/slide-cover/custom.jpg' }] }), { headers: { 'content-type': 'application/json' } })));
    const dek = await loadDekSiswa('pte', 'B1.2');
    expect(dek?.[1][0].cover).toBe('/slide-cover/custom.jpg');
  });
});
