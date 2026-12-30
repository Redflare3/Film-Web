import { useState } from 'react'

const BASE_URL = import.meta.env.VITE_API_URL
const KUNCI_TOKEN = 'filmvault_token'

// Token disimpan di sessionStorage (hilang saat tab ditutup)
function bacaToken() {
  try {
    return sessionStorage.getItem(KUNCI_TOKEN)
  } catch {
    return null
  }
}

function simpanToken(token) {
  try {
    if (token) sessionStorage.setItem(KUNCI_TOKEN, token)
    else sessionStorage.removeItem(KUNCI_TOKEN)
  } catch {
    // abaikan: aplikasi tetap jalan tanpa penyimpanan
  }
}

async function bacaPesan(res) {
  try {
    const body = await res.json()
    return Array.isArray(body.message) ? body.message.join(', ') : body.message
  } catch {
    return `Server membalas status ${res.status}`
  }
}

function pesanJaringan(err) {
  return err.message === 'Failed to fetch'
    ? 'Backend tidak dapat dihubungi. Pastikan server NestJS sudah berjalan.'
    : err.message
}

function AiIsiForm({ onDraf }) {
  const [token, setToken] = useState(bacaToken)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [teks, setTeks] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [info, setInfo] = useState(null)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (!res.ok) throw new Error(await bacaPesan(res))
      const data = await res.json()
      simpanToken(data.accessToken)
      setToken(data.accessToken)
      setPassword('')
    } catch (err) {
      setError(pesanJaringan(err))
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    simpanToken(null)
    setToken(null)
    setInfo(null)
    setError(null)
  }

  const handleIsi = async (e) => {
    e.preventDefault()
    if (!teks.trim()) return

    setLoading(true)
    setError(null)
    setInfo(null)
    try {
      const res = await fetch(`${BASE_URL}/ai/isi-form`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ teks }),
      })

      if (res.status === 401) {
        simpanToken(null)
        setToken(null)
        throw new Error('Sesi login berakhir. Silakan login lagi.')
      }
      if (!res.ok) throw new Error(await bacaPesan(res))

      const { draf, fallback } = await res.json()
      onDraf(draf) // hanya mengisi form sebagai draf, TIDAK menyimpan ke database

      if (fallback.length >= 5) {
        setInfo('AI tidak menemukan data film yang bisa diisi dari teks itu.')
      } else if (fallback.length > 0) {
        setInfo(
          `Draf sudah mengisi form di bawah. Belum terisi: ${fallback.join(', ')}. Periksa dulu sebelum menekan Tambah.`
        )
      } else {
        setInfo('Draf sudah mengisi form di bawah. Periksa dulu sebelum menekan Tambah.')
      }
    } catch (err) {
      setError(pesanJaringan(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="ai" className="ai-section">
      <h2 className="section-judul">Isi form dengan AI</h2>
      <p className="section-sub">
        Tulis tentang sebuah film dengan kalimat bebas. AI hanya menyiapkan draf,
        kamu yang memutuskan menyimpannya.
      </p>

      <div className="ai-box">
        {!token ? (
          <form className="ai-login" onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="tombol tombol--primary" disabled={loading}>
              {loading ? 'Masuk...' : 'Login untuk memakai AI'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleIsi} className="ai-box">
            <textarea
              rows={3}
              maxLength={500}
              placeholder="Contoh: Semalam nonton Dune Part Two, Denis Villeneuve, rilis 2024, sci-fi epik, kasih 9"
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
            />
            <div className="ai-aksi">
              <span className="ai-hitung">{teks.length}/500 karakter</span>
              <span className="ai-tombol">
                <button type="button" className="tombol tombol--outline" onClick={handleLogout}>
                  Logout
                </button>{' '}
                <button
                  type="submit"
                  className="tombol tombol--primary"
                  disabled={loading || !teks.trim()}
                >
                  {loading ? 'Memproses...' : 'Isi form dengan AI'}
                </button>
              </span>
            </div>
          </form>
        )}

        {error && <div className="pesan">{error}</div>}
        {info && <div className="ai-info">{info}</div>}
      </div>
    </section>
  )
}

export default AiIsiForm