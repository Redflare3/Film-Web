"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ambilJson = ambilJson;
exports.normalize = normalize;
const BATAS = { judul: 150, sutradara: 100, genre: 50, sinopsis: 500 };
function ambilJson(mentah) {
    if (typeof mentah !== 'string')
        return mentah;
    const teks = mentah.replace(/```(?:json)?/gi, '').trim();
    const awal = teks.indexOf('{');
    const akhir = teks.lastIndexOf('}');
    if (awal === -1 || akhir <= awal)
        return null;
    try {
        return JSON.parse(teks.slice(awal, akhir + 1));
    }
    catch {
        return null;
    }
}
function bersihkanTeks(nilai, batas) {
    if (typeof nilai !== 'string')
        return '';
    return nilai
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .replace(/[<>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, batas);
}
function keAngka(nilai) {
    if (typeof nilai === 'number')
        return Number.isFinite(nilai) ? nilai : null;
    if (typeof nilai === 'string' && nilai.trim() !== '') {
        const n = Number(nilai.trim().replace(',', '.'));
        return Number.isFinite(n) ? n : null;
    }
    return null;
}
function normalize(mentah) {
    const obj = ambilJson(mentah);
    const sumber = obj !== null && typeof obj === 'object' && !Array.isArray(obj)
        ? obj
        : {};
    const fallback = [];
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
    }
    else {
        rating = Math.round(rating * 10) / 10;
    }
    if (!judul)
        fallback.push('judul');
    if (!sutradara)
        fallback.push('sutradara');
    if (tahun === null)
        fallback.push('tahun');
    if (!genre)
        fallback.push('genre');
    if (rating === null)
        fallback.push('rating');
    return {
        draf: { judul, sutradara, tahun, genre, rating, sinopsis },
        fallback,
    };
}
//# sourceMappingURL=normalize.js.map