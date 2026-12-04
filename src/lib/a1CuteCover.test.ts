import { describe, expect, it } from 'vitest';
import { a1CuteCover } from './a1CuteCover';

describe('penggantian sampul SVG lama', () => {
  it('memakai aset A1 yang tersedia', () => {
    expect(a1CuteCover('/slide-cover/arabic-a1-2-sesi-1-cover-cute-vector-v1.svg')).toBe('/slide-cover/a1-cute-2026-11/arabic-a1-2-sesi-1.webp');
  });
  it('memakai A1 bahasa yang sama untuk level lanjutan', () => {
    expect(a1CuteCover('/slide-cover/arabic-b2-1-sesi-1-cover-cute-vector-v1.svg')).toMatch(/^\/slide-cover\/a1-cute-2026-11\/arabic-a1-[123]-sesi-1\.webp$/);
  });
  it('mempertahankan gambar lain dan slide isi', () => {
    for (const cover of ['/slide-cover/custom.jpg', '/slide-cover/french-a1-2-sesi-99-cover-cute-vector-v1.svg', 'https://example.com/custom.svg']) expect(a1CuteCover(cover)).toBe(cover);
    const cover = '/slide-cover/arabic-a1-2-sesi-1-cover-cute-vector-v1.svg';
    expect(a1CuteCover(cover, false)).toBe(cover);
  });
});
