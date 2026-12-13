function keAngka(nilai) {
  if (nilai === '' || nilai === null || nilai === undefined) return NaN
  return Number(nilai)
}

export function filterDanUrutFilm(
  daftarFilm,
  { kataKunci = '', genre = 'Semua', urutan = 'rating' } = {}
) {
  const kata = kataKunci.trim().toLowerCase()

  return daftarFilm
    .filter((f) => genre === 'Semua' || f.genre === genre)
    .filter((f) =>
      [f.judul, f.sutradara, f.genre].join(' ').toLowerCase().includes(kata)
    )
    .sort((a, b) => {
      if (urutan === 'rating') return b.rating - a.rating
      if (urutan === 'tahun') return b.tahun - a.tahun
      return a.judul.localeCompare(b.judul)
    })
}

export function validasiFilm({ judul, tahun, genre, rating } = {}) {
  const errors = []

  if (!String(judul ?? '').trim()) errors.push('Judul wajib diisi')
  if (!String(genre ?? '').trim()) errors.push('Genre wajib diisi')

  const t = keAngka(tahun)
  if (!Number.isInteger(t) || t < 1888 || t > 2100) {
    errors.push('Tahun harus bilangan bulat antara 1888 dan 2100')
  }

  const r = keAngka(rating)
  if (Number.isNaN(r) || r < 0 || r > 10) {
    errors.push('Rating harus berupa angka 0 sampai 10')
  }

  return { valid: errors.length === 0, errors }
}

export function keFilm(show) {
  return {
    judul: show.name,
    sutradara: show.network?.name || show.webChannel?.name || 'Tidak diketahui',
    tahun: show.premiered ? Number(show.premiered.slice(0, 4)) : 0,
    genre: show.genres?.[0] || 'Lainnya',
    rating: show.rating?.average ?? 0,
    cover: show.image?.medium || '',
  }
}