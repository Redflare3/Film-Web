import Navbar from './components/Navbar'
import FormTambahFilm from './components/FormTambahFilm'
import CariFilmAPI from './components/CariFilmAPI'
import DaftarFilm from './components/DaftarFilm'
import Footer from './components/Footer'
import { filterDanUrutFilm } from './utils/film'
import './App.css'
import { useState, useEffect, useMemo, useCallback } from 'react'
import { useDebounce } from './hooks/useDebounce'
import AiIsiForm from './components/AiIsiForm'

//Tempat CRUD nya
const API_URL = `${import.meta.env.VITE_API_URL}/film`

async function bacaError(res) {
  try {
    const body = await res.json()
    return Array.isArray(body.message) ? body.message.join(', ') : body.message
  } catch {
    return `Server membalas status ${res.status}`
  }
}

function App() {
  const [daftarFilm, setDaftarFilm] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [percobaan, setPercobaan] = useState(0)
  const [pesan, setPesan] = useState(null)

  const [kataKunci, setKataKunci] = useState('')
  const [genreAktif, setGenreAktif] = useState('Semua')
  const [urutan, setUrutan] = useState('rating')
  const kataTunda = useDebounce(kataKunci, 300)
  const [draf, setDraf] = useState(null)
  const [versiDraf, setVersiDraf] = useState(0)

  const terimaDraf = (hasil) => {
    setDraf(hasil)
    setVersiDraf((v) => v + 1)
  }
  const daftarGenre = useMemo(
    () => ['Semua', ...new Set(daftarFilm.map((f) => f.genre))],
    [daftarFilm]
  )

  const filmTampil = useMemo(
    () =>
      filterDanUrutFilm(daftarFilm, {
        kataKunci: kataTunda,
        genre: genreAktif,
        urutan,
      }),
    [daftarFilm, kataTunda, genreAktif, urutan]
  )

  const judulTersimpan = useMemo(
    () => daftarFilm.map((f) => f.judul.toLowerCase()),
    [daftarFilm]
  )

  useEffect(() => {
    const controller = new AbortController()

    async function ambilFilm() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(API_URL, { signal: controller.signal })
        if (!res.ok) throw new Error(`Server membalas status ${res.status}`)
        setDaftarFilm(await res.json())
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(
          err.message === 'Failed to fetch'
            ? 'Backend tidak dapat dihubungi. Pastikan server NestJS sudah berjalan.'
            : err.message
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    ambilFilm()
    return () => controller.abort()
  }, [percobaan])

  const tambahFilm = useCallback(async (filmBaru) => {
    setPesan(null)
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filmBaru),
      })
      if (!res.ok) throw new Error(await bacaError(res))
      const tersimpan = await res.json()
      setDaftarFilm((lama) => [...lama, tersimpan])
    } catch (err) {
      setPesan(`Gagal menambah film: ${err.message}`)
    }
  }, [])

  const ubahRating = useCallback(async (id, ratingLama) => {
    const input = window.prompt('Rating baru (0-10):', ratingLama)
    if (input === null) return

    const rating = Number(input)
    if (input.trim() === '' || Number.isNaN(rating) || rating < 0 || rating > 10) {
      setPesan('Rating harus berupa angka 0 sampai 10.')
      return
    }

    setPesan(null)
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      })
      if (!res.ok) throw new Error(await bacaError(res))
      const diperbarui = await res.json()
      setDaftarFilm((lama) => lama.map((f) => (f.id === id ? diperbarui : f)))
    } catch (err) {
      setPesan(`Gagal mengubah rating: ${err.message}`)
    }
  }, [])


  const hapusFilm = useCallback(async (id) => {
    if (!window.confirm('Hapus film ini dari koleksi?')) return

    setPesan(null)
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(await bacaError(res))
      setDaftarFilm((lama) => lama.filter((f) => f.id !== id))
    } catch (err) {
      setPesan(`Gagal menghapus film: ${err.message}`)
    }
  }, [])

  return (
    <>
      <Navbar
        kataKunci={kataKunci}
        onUbahKataKunci={setKataKunci}
        daftarGenre={daftarGenre}
        genreAktif={genreAktif}
        onUbahGenre={setGenreAktif}
      />

      <main className="page">
        <AiIsiForm onDraf={terimaDraf} />
        <FormTambahFilm key={versiDraf} nilaiAwal={draf} onTambah={tambahFilm} />
        <CariFilmAPI
          onTambah={tambahFilm}
          judulTersimpan={judulTersimpan}
        />

        <section id="koleksi" className="koleksi">
          <h2 className="section-judul">Daftar Film</h2>

          {pesan && <div className="pesan">{pesan}</div>}

          <div className="toolbar">
            <span>
              <strong>{filmTampil.length} film</strong> ditampilkan
            </span>
            <label className="toolbar__urut">
              Urutkan
              <select
                className="select"
                value={urutan}
                onChange={(e) => setUrutan(e.target.value)}
              >
                <option value="rating">Rating tertinggi</option>
                <option value="tahun">Tahun terbaru</option>
                <option value="judul">Judul A-Z</option>
              </select>
            </label>
          </div>

          {loading && (
            <div className="status status--loading">
              <span className="spinner" />
              Memuat data dari database...
            </div>
          )}

          {error && (
            <div className="status status--error">
              <p> Gagal mengambil data: {error}</p>
              <button
                className="tombol tombol--outline"
                onClick={() => setPercobaan((p) => p + 1)}
              >
                Coba Lagi
              </button>
            </div>
          )}

          {!loading && !error && (
            <DaftarFilm
              daftarFilm={filmTampil}
              totalFilm={daftarFilm.length}
              onHapus={hapusFilm}
              onUbahRating={ubahRating}
            />
          )}
        </section>
      </main>

      <Footer namaApp="FilmVault" />
    </>
  )
}

export default App