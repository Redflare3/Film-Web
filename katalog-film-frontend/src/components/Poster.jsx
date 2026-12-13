import { useState } from 'react'

function Poster({ cover, judul }) {
  const [gagal, setGagal] = useState(false)

  if (!cover || gagal) {
    return (
      <div className="poster poster--kosong">
        <span>🎞️</span>
        <small>Taruh cover di sini</small>
      </div>
    )
  }

  return (
    <img
      className="poster"
      src={cover}
      alt={`Cover film ${judul}`}
      loading="lazy"
      decoding="async"
      width="300"
      height="450"
      onError={() => setGagal(true)}
    />
  )
}

export default Poster