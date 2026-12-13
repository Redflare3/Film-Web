// Normalisasi balasan model. Isi balasan TIDAK dipercaya: tiap field divalidasi
// ulang, field di luar daftar dibuang, dan nilai yang tidak sesuai diganti fallback.

export interface DrafFilm {
  judul: string;
  sutradara: string;
  tahun: number | null;
  genre: string;
  rating: number | null;
  sinopsis: string;
}

export interface HasilNormalisasi {
  draf: DrafFilm;
  fallback: string[]; // nama field yang diganti nilai cadangan / dibiarkan kosong
}

const BATAS = { judul: 150, sutradara: 100, genre: 50, sinopsis: 500 } as const;

// Ambil objek JSON dari teks mentah (model kadang membungkusnya dengan ```json)
export function ambilJson(mentah: unknown): unknown {
  if (typeof mentah !== 'string') return mentah;
  const teks = mentah.replace(/```(?:json)?/gi, '').trim();
  const awal = teks.indexOf('{');
  const akhir = teks.lastIndexOf('}');
  if (awal === -1 || akhir <= awal) return null;
  try {
    return JSON.parse(teks.slice(awal, akhir + 1));
  } catch {
    return null;
  }
}

function bersihkanTeks(nilai: unknown, batas: number): string {
  if (typeof nilai !== 'string') return '';
  return nilai
    .replace(/[\u0000-\u001f\u007f]/g, ' ') // karakter kontrol
    .replace(/[<>]/g, '') // buang tanda tag
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, batas);
}

function keAngka(nilai: unknown): number | null {
  if (typeof nilai === 'number') return Number.isFinite(nilai) ? nilai : null;
  if (typeof nilai === 'string' && nilai.trim() !== '') {
    const n = Number(nilai.trim().replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function normalize(mentah: unknown): HasilNormalisasi {
  const obj = ambilJson(mentah);
  const sumber: Record<string, unknown> =
    obj !== null && typeof obj === 'object' && !Array.isArray(obj)
      ? (obj as Record<string, unknown>)
      : {};

  const fallback: string[] = [];

  const judul = bersihkanTeks(sumber.judul, BATAS.judul);
  const sutradara = bersihkanTeks(sumber.sutradara, BATAS.sutradara);
  const genre = bersihkanTeks(sumber.genre, BATAS.genre);
  const sinopsis = bersihkanTeks(sumber.sinopsis, BATAS.sinopsis);

  let tahun = keAngka(sumber.tahun);
  if (tahun === null || !Number.isInteger(tahun) || tahun < 1888 || tahun > 2100) {
    tahun = null;
  }

  let rating = keAngka(sumber.rating);
  if (rating === null || rating < 0 || rating > 10) {
    rating = null;
  } else {
    rating = Math.round(rating * 10) / 10;
  }

  if (!judul) fallback.push('judul');
  if (!sutradara) fallback.push('sutradara');
  if (tahun === null) fallback.push('tahun');
  if (!genre) fallback.push('genre');
  if (rating === null) fallback.push('rating');

  return {
    draf: { judul, sutradara, tahun, genre, rating, sinopsis },
    fallback,
  };
}