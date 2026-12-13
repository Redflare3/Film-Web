import { useState } from 'react'
import { validasiFilm } from '../utils/film'

// nilaiAwal: draf dari AI (opsional). Form tetap harus dikirim manual oleh pengguna.
function FormTambahFilm({ onTambah, nilaiAwal }) {
  const [judul, setJudul] = useState(nilaiAwal?.judul ?? '')
  const [sutradara, setSutradara] = useState(nilaiAwal?.sutradara ?? '')
  const [tahun, setTahun] = useState(nilaiAwal?.tahun != null ? String(nilaiAwal.tahun) : '')
  const [genre, setGenre] = useState(nilaiAwal?.genre ?? '')
  const [rating, setRating] = useState(nilaiAwal?.rating != null ? String(nilaiAwal.rating) : '')
  const [cover, setCover] = useState('')
  const [sinopsis, setSinopsis] = useState(nilaiAwal?.sinopsis ?? '')
  const [errorForm, setErrorForm] = useState([])

  const handleSubmit = (e) => {
    e.preventDefault()

    const hasil = validasiFilm({ judul, tahun, genre, rating })
    if (!hasil.valid) {
      setErrorForm(hasil.errors)
      return
    }
    setErrorForm([])

    const genreRapi = genre.trim()

    onTambah({
      judul: judul.trim(),
      sutradara: sutradara.trim() || 'Tidak diketahui',
      tahun: Number(tahun),
      genre: genreRapi.charAt(0).toUpperCase() + genreRapi.slice(1),
      rating: Number(rating),
      cover: cover.trim(),
      sinopsis: sinopsis.trim(),
    })

    setJudul('')
    setSutradara('')
    setTahun('')
    setGenre('')
    setRating('')
    setCover('')
    setSinopsis('')
  }

  return (
    <section id="tambah" className="form-section">
      <h2 className="section-judul">Tambah film baru</h2>
      <p className="section-sub">Isi data film yang ingin kamu masukkan ke koleksi.</p>

      <form className="form" onSubmit={handleSubmit}>
        {nilaiAwal && (
          <div className="ai-info">
            Draf dari AI, belum disimpan. Periksa dan ubah bila perlu, lalu klik
            Tambah untuk menyimpan.
          </div>
        )}
        <input type="text" placeholder="Judul film" value={judul}
          onChange={(e) => setJudul(e.target.value)} required />
        <input type="text" placeholder="Sutradara" value={sutradara}
          onChange={(e) => setSutradara(e.target.value)} />
        <input type="number" placeholder="Tahun rilis" min="1900" max="2100" value={tahun}
          onChange={(e) => setTahun(e.target.value)} required />
        <input type="text" placeholder="Genre (mis. Drama)" value={genre}
          onChange={(e) => setGenre(e.target.value)} required />
        <input type="number" placeholder="Rating (0-10)" step="0.1" min="0" max="10" value={rating}
          onChange={(e) => setRating(e.target.value)} required />
        <input type="text" placeholder="URL cover (opsional)" value={cover}
          onChange={(e) => setCover(e.target.value)} />
        <textarea rows={2} placeholder="Sinopsis (opsional)" value={sinopsis}
          onChange={(e) => setSinopsis(e.target.value)} />
        {errorForm.length > 0 && (
          <ul className="form-error">
            {errorForm.map((pesan) => <li key={pesan}>{pesan}</li>)}
          </ul>
        )}
        <button type="submit" className="tombol tombol--primary">Tambah</button>
      </form>
    </section>
  )
}

export default FormTambahFilm