import { describe, it, expect } from 'vitest'
import { filterDanUrutFilm, validasiFilm, keFilm } from './film'

const data = [
  { id: 1, judul: 'Interstellar', sutradara: 'Christopher Nolan', genre: 'Sci-Fi', tahun: 2014, rating: 8.7 },
  { id: 2, judul: 'Parasite', sutradara: 'Bong Joon-ho', genre: 'Thriller', tahun: 2019, rating: 8.5 },
  { id: 3, judul: 'Arrival', sutradara: 'Denis Villeneuve', genre: 'Sci-Fi', tahun: 2016, rating: 7.9 },
]

describe('filterDanUrutFilm', () => {
  it('mengurutkan dari rating tertinggi secara default (happy path)', () => {
    const hasil = filterDanUrutFilm(data)
    expect(hasil.map((f) => f.judul)).toEqual(['Interstellar', 'Parasite', 'Arrival'])
  })

  it('memfilter berdasarkan genre', () => {
    const hasil = filterDanUrutFilm(data, { genre: 'Sci-Fi' })
    expect(hasil.map((f) => f.judul)).toEqual(['Interstellar', 'Arrival'])
  })

  it('pencarian tidak peka huruf besar-kecil dan mencakup nama sutradara', () => {
    const hasil = filterDanUrutFilm(data, { kataKunci: '  NOLAN ' })
    expect(hasil.map((f) => f.judul)).toEqual(['Interstellar'])
  })

  it('mengurutkan berdasarkan tahun terbaru dan judul A-Z', () => {
    expect(filterDanUrutFilm(data, { urutan: 'tahun' }).map((f) => f.judul))
      .toEqual(['Parasite', 'Arrival', 'Interstellar'])
    expect(filterDanUrutFilm(data, { urutan: 'judul' }).map((f) => f.judul))
      .toEqual(['Arrival', 'Interstellar', 'Parasite'])
  })

  it('mengembalikan array kosong jika tidak ada yang cocok (edge case)', () => {
    expect(filterDanUrutFilm(data, { kataKunci: 'zzzz' })).toEqual([])
  })

  it('tidak mengubah array asli (edge case)', () => {
    const salinan = [...data]
    filterDanUrutFilm(data, { urutan: 'judul' })
    expect(data).toEqual(salinan)
  })
})

describe('validasiFilm', () => {
  it('menerima data yang lengkap dan benar (happy path)', () => {
    const hasil = validasiFilm({ judul: 'Dune', tahun: 2021, genre: 'Sci-Fi', rating: 8 })
    expect(hasil).toEqual({ valid: true, errors: [] })
  })

  it('menerima angka dalam bentuk string seperti dari input form', () => {
    const hasil = validasiFilm({ judul: 'Dune', tahun: '2021', genre: 'Sci-Fi', rating: '8.5' })
    expect(hasil.valid).toBe(true)
  })

  it('menolak judul yang hanya berisi spasi (edge case)', () => {
    const hasil = validasiFilm({ judul: '   ', tahun: 2021, genre: 'Drama', rating: 7 })
    expect(hasil.valid).toBe(false)
    expect(hasil.errors).toContain('Judul wajib diisi')
  })

  it('menolak rating di luar 0-10 (edge case)', () => {
    const hasil = validasiFilm({ judul: 'X', tahun: 2021, genre: 'Drama', rating: 11 })
    expect(hasil.errors).toContain('Rating harus berupa angka 0 sampai 10')
  })

  it('menolak rating string kosong, bukan dianggap 0 (edge case)', () => {
    const hasil = validasiFilm({ judul: 'X', tahun: 2021, genre: 'Drama', rating: '' })
    expect(hasil.valid).toBe(false)
  })

  it('menolak tahun di luar rentang atau bukan bilangan bulat', () => {
    expect(validasiFilm({ judul: 'X', tahun: 1800, genre: 'A', rating: 5 }).valid).toBe(false)
    expect(validasiFilm({ judul: 'X', tahun: 2020.5, genre: 'A', rating: 5 }).valid).toBe(false)
  })

  it('mengumpulkan semua pesan error sekaligus untuk input kosong', () => {
    const hasil = validasiFilm({})
    expect(hasil.valid).toBe(false)
    expect(hasil.errors).toHaveLength(4)
  })
})

describe('keFilm', () => {
  it('mengubah data TVMaze lengkap menjadi format film (happy path)', () => {
    const show = {
      name: 'Sherlock',
      network: { name: 'BBC One' },
      premiered: '2010-07-25',
      genres: ['Drama', 'Crime'],
      rating: { average: 9.1 },
      image: { medium: 'https://contoh.com/sherlock.jpg' },
    }
    expect(keFilm(show)).toEqual({
      judul: 'Sherlock',
      sutradara: 'BBC One',
      tahun: 2010,
      genre: 'Drama',
      rating: 9.1,
      cover: 'https://contoh.com/sherlock.jpg',
    })
  })

  it('memakai nilai cadangan jika data tidak lengkap (edge case)', () => {
    const show = { name: 'Tanpa Data', genres: [], premiered: null, rating: { average: null }, image: null }
    expect(keFilm(show)).toEqual({
      judul: 'Tanpa Data',
      sutradara: 'Tidak diketahui',
      tahun: 0,
      genre: 'Lainnya',
      rating: 0,
      cover: '',
    })
  })

  it('memakai webChannel jika network tidak ada', () => {
    const show = { name: 'X', webChannel: { name: 'Netflix' }, genres: ['Drama'] }
    expect(keFilm(show).sutradara).toBe('Netflix')
  })
})