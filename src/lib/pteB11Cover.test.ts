import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { normalizeSlide } from './materiSlides';
import { pteB11Cover, pteB11SessionCover } from './pteB11Cover';

describe('sampul PTE B1.1', () => {
  it('memetakan 16 sesi ke aset yang tersedia dan diterima pembaca slide', () => {
    for (let sesi = 1; sesi <= 16; sesi++) {
      const target = `/slide-cover/pte-b1-1-minimal-v1/sesi-${sesi}.webp`;
      expect(existsSync(`public${target}`)).toBe(true);
      expect(pteB11SessionCover("pte-b1-1", sesi)).toBe(target);
      for (const program of ['pte', 'pte-academic']) {
        const cover = `/slide-cover/${program}-b1-1-sesi-${sesi}-cover-cute-vector-v1.svg`;
        expect(normalizeSlide({ type: 'title', heading: 'PTE', cover })?.cover).toBe(target);
      }
      expect(normalizeSlide({ type: 'title', heading: 'PTE', cover: target })?.cover).toBe(target);
    }
  });
  it('mempertahankan level lain, sampul khusus, dan slide isi', () => {
    for (const cover of ['/slide-cover/pte-b1-2-sesi-1-cover-cute-vector-v1.svg', '/slide-cover/custom.jpg', '/slide-cover/pte-b1-1-sesi-17-cover-cute-vector-v1.svg']) {
      expect(pteB11Cover(cover)).toBe(cover);
    }
    expect(pteB11SessionCover('pte-b1-2', 1)).toBeUndefined();
    expect(pteB11SessionCover('pte-b1-1', 17)).toBeUndefined();
    const cover = '/slide-cover/pte-b1-1-sesi-1-cover-cute-vector-v1.svg';
    expect(pteB11Cover(cover, false)).toBe(cover);
  });
});
