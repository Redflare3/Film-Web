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
    fallback: string[];
}
export declare function ambilJson(mentah: unknown): unknown;
export declare function normalize(mentah: unknown): HasilNormalisasi;
