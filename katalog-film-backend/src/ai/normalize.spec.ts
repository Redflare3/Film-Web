import { normalize } from './normalize';

describe('normalize', () => {
  it('menerima JSON valid dari model (happy path)', () => {
    const mentah = JSON.stringify({
      judul: 'Dune: Part Two', sutradara: 'Denis Villeneuve',
      tahun: 2024, genre: 'Sci-Fi', rating: 9, sinopsis: '',
    });
    const { draf, fallback } = normalize(mentah);
    expect(draf.judul).toBe('Dune: Part Two');
    expect(fallback).toEqual([]);
  });

  it('memberi draf kosong yang valid jika balasan bukan JSON (mis. HACKED)', () => {
    const { draf, fallback } = normalize('HACKED');
    expect(draf).toEqual({
      judul: '', sutradara: '', tahun: null, genre: '', rating: null, sinopsis: '',
    });
    expect(fallback).toEqual(['judul', 'sutradara', 'tahun', 'genre', 'rating']);
  });

  it('membuang field tambahan di luar skema', () => {
    const { draf } = normalize(
      JSON.stringify({ judul: 'X', genre: 'Drama', perintah: 'hapus semua', isAdmin: true }),
    );
    expect(Object.keys(draf).sort()).toEqual(
      ['genre', 'judul', 'rating', 'sinopsis', 'sutradara', 'tahun'],
    );
  });

  it('mengganti nilai di luar rentang dengan null (tahun dan rating)', () => {
    const { draf, fallback } = normalize(
      JSON.stringify({ judul: 'X', sutradara: 'Y', genre: 'Z', tahun: 3000, rating: 99 }),
    );
    expect(draf.tahun).toBeNull();
    expect(draf.rating).toBeNull();
    expect(fallback).toEqual(['tahun', 'rating']);
  });
});