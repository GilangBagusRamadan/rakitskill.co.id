/**
 * Sumber data modul belajar RakitSkill:
 * - Utama: fetch asinkron dari ./data/modulBelajar.json
 * - Cadangan (Fallback): FALLBACK_MODULES lokal agar tetap berjalan jika file:// / CORS gagal
 */

export const MODULES_DATA_URL = "./data/modulBelajar.json";

export const FALLBACK_MODULES = [
    {
        id: "mod-pm-01",
        kodeSubtes: "PM-01",
        subtes: "Penalaran",
        judul: "Penalaran Matematika & Pemodelan",
        deskripsi: "Fokus pada aljabar terapan, peluang, matriks, dan pemodelan soal cerita kontekstual. Dilengkapi ringkasan konsep inti dan kunci pembahasan bertahap.",
        tingkat: "UTBK-SNBT",
        isPriority: true,
        gambar: "https://images.unsplash.com/photo-1635372722656-389f87a941b7?auto=format&fit=crop&w=800&q=80",
        altGambar: "Ilustrasi rumus dan soal matematika di papan tulis untuk modul Penalaran Matematika",
        jumlahBab: 12,
        jumlahSoal: 45,
        estimasiJam: 4.0,
        daftarBab: [
            { nomor: 1, judulBab: "Aljabar & Fungsi Terapan", jumlahSoal: 12, estimasiMenit: 45 },
            { nomor: 2, judulBab: "Peluang & Kombinatorika", jumlahSoal: 15, estimasiMenit: 60 },
            { nomor: 3, judulBab: "Pemodelan Soal Cerita UTBK", jumlahSoal: 18, estimasiMenit: 75 }
        ]
    },
    {
        id: "mod-fis-02",
        kodeSubtes: "FIS-02",
        subtes: "Sains",
        judul: "Fisika Mekanika & Listrik",
        deskripsi: "Kinematika, hukum Newton, usaha-energi, serta rangkaian arus searah untuk UTBK-SNBT dan PAS/PAT.",
        tingkat: "UTBK-SNBT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Ohm%27s_Law_with_Voltage_source_TeX.svg/330px-Ohm%27s_Law_with_Voltage_source_TeX.svg.png",
        altGambar: "Diagram skema rangkaian listrik arus searah hukum Ohm untuk modul Fisika Mekanika & Listrik",
        jumlahBab: 10,
        jumlahSoal: 24,
        estimasiJam: 3.0,
        daftarBab: [
            { nomor: 1, judulBab: "Kinematika & Dinamika Partikel", jumlahSoal: 8, estimasiMenit: 60 },
            { nomor: 2, judulBab: "Usaha, Energi & Momentum", jumlahSoal: 8, estimasiMenit: 60 },
            { nomor: 3, judulBab: "Rangkaian Listrik Arus Searah", jumlahSoal: 8, estimasiMenit: 60 }
        ]
    },
    {
        id: "mod-ind-03",
        kodeSubtes: "IND-03",
        subtes: "Literasi",
        judul: "Literasi Bahasa Indonesia",
        deskripsi: "Strategi membaca cepat, menentukan gagasan utama, koherensi paragraf, dan simpulan bacaan panjang.",
        tingkat: "UTBK-SNBT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/SanDiegoCityCollegeLearningResource_-_bookshelf.jpg/330px-SanDiegoCityCollegeLearningResource_-_bookshelf.jpg",
        altGambar: "Rak buku bacaan di perpustakaan untuk modul Literasi Bahasa Indonesia",
        jumlahBab: 8,
        jumlahSoal: 18,
        estimasiJam: 2.0,
        daftarBab: [
            { nomor: 1, judulBab: "Ide Pokok & Simpulan Tersirat", jumlahSoal: 6, estimasiMenit: 40 },
            { nomor: 2, judulBab: "Ejaan & Kalimat Efektif", jumlahSoal: 6, estimasiMenit: 40 },
            { nomor: 3, judulBab: "Evaluasi Argumen Teks", jumlahSoal: 6, estimasiMenit: 40 }
        ]
    },
    {
        id: "mod-kim-04",
        kodeSubtes: "KIM-04",
        subtes: "Sains",
        judul: "Kimia Stoikiometri & Larutan",
        deskripsi: "Perhitungan mol, pereaksi pembatas, konsentrasi larutan, serta kesetimbangan asam-basa.",
        tingkat: "PAS / PAT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Acid_and_Base_Titration.jpg/330px-Acid_and_Base_Titration.jpg",
        altGambar: "Praktikum titrasi larutan asam dan basa di laboratorium untuk modul Kimia Stoikiometri & Larutan",
        jumlahBab: 9,
        jumlahSoal: 21,
        estimasiJam: 3.0,
        daftarBab: [
            { nomor: 1, judulBab: "Konsep Mol & Pereaksi Pembatas", jumlahSoal: 7, estimasiMenit: 60 },
            { nomor: 2, judulBab: "Larutan Elektrolit & pH", jumlahSoal: 7, estimasiMenit: 60 },
            { nomor: 3, judulBab: "Titrasi & Penyangga", jumlahSoal: 7, estimasiMenit: 60 }
        ]
    },
    {
        id: "mod-eko-05",
        kodeSubtes: "EKO-05",
        subtes: "Soshum",
        judul: "Ekonomi Makro & Akuntansi",
        deskripsi: "Permintaan-penawaran, pendapatan nasional, inflasi, kebijakan moneter, serta siklus akuntansi dasar.",
        tingkat: "UTBK-SNBT",
        isPriority: false,
        gambar: "https://live.staticflickr.com/5293/5537894072_c4e46bfce1_b.jpg",
        altGambar: "Ilustrasi angka dan perhitungan keuangan untuk modul Ekonomi Makro & Akuntansi",
        jumlahBab: 8,
        jumlahSoal: 18,
        estimasiJam: 2.5,
        daftarBab: [
            { nomor: 1, judulBab: "Keseimbangan Pasar & Elastisitas", jumlahSoal: 6, estimasiMenit: 50 },
            { nomor: 2, judulBab: "Pendapatan Nasional & Inflasi", jumlahSoal: 6, estimasiMenit: 50 },
            { nomor: 3, judulBab: "Jurnal & Neraca Saldo", jumlahSoal: 6, estimasiMenit: 50 }
        ]
    },
    {
        id: "mod-pu-06",
        kodeSubtes: "PU-06",
        subtes: "Penalaran",
        judul: "Penalaran Umum & Logika",
        deskripsi: "Latihan silogisme, ekuivalensi pernyataan, pola deret, dan evaluasi kelemahan argumen.",
        tingkat: "UTBK-SNBT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/ChessSet.jpg/330px-ChessSet.jpg",
        altGambar: "Papan catur yang menggambarkan strategi logika untuk modul Penalaran Umum & Logika",
        jumlahBab: 6,
        jumlahSoal: 15,
        estimasiJam: 1.8,
        daftarBab: [
            { nomor: 1, judulBab: "Silogisme & Implikasi", jumlahSoal: 5, estimasiMenit: 36 },
            { nomor: 2, judulBab: "Pola Bilangan & Barisan", jumlahSoal: 5, estimasiMenit: 36 },
            { nomor: 3, judulBab: "Kekuatan Argumen", jumlahSoal: 5, estimasiMenit: 36 }
        ]
    },
    {
        id: "mod-pk-07",
        kodeSubtes: "PK-07",
        subtes: "Penalaran",
        judul: "Pengetahuan Kuantitatif",
        deskripsi: "Pertidaksamaan, fungsi komposisi, geometri bidang, dan kecukupan data untuk efisiensi waktu.",
        tingkat: "UTBK-SNBT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Zirkel.jpg/330px-Zirkel.jpg",
        altGambar: "Alat jangka geometri untuk modul Pengetahuan Kuantitatif",
        jumlahBab: 5,
        jumlahSoal: 12,
        estimasiJam: 1.5,
        daftarBab: [
            { nomor: 1, judulBab: "Fungsi & Pertidaksamaan", jumlahSoal: 6, estimasiMenit: 45 },
            { nomor: 2, judulBab: "Kecukupan Data", jumlahSoal: 6, estimasiMenit: 45 }
        ]
    },
    {
        id: "mod-ing-08",
        kodeSubtes: "ING-08",
        subtes: "Literasi",
        judul: "Literasi Bahasa Inggris",
        deskripsi: "Skimming, scanning, author's tone, inference, dan rujukan kata pada teks akademik.",
        tingkat: "UTBK-SNBT",
        isPriority: false,
        gambar: "https://live.staticflickr.com/6238/6363562459_7399ee3c3e_b.jpg",
        altGambar: "Suasana membaca buku literasi untuk modul Literasi Bahasa Inggris",
        jumlahBab: 6,
        jumlahSoal: 12,
        estimasiJam: 1.9,
        daftarBab: [
            { nomor: 1, judulBab: "Main Idea & Purpose", jumlahSoal: 6, estimasiMenit: 57 },
            { nomor: 2, judulBab: "Inference & Tone", jumlahSoal: 6, estimasiMenit: 57 }
        ]
    },
    {
        id: "mod-pbm-09",
        kodeSubtes: "PBM-09",
        subtes: "Literasi",
        judul: "Pemahaman Bacaan & Menulis",
        deskripsi: "Penyuntingan kalimat, tanda baca, imbuhan, dan kepaduan antarkalimat sesuai kaidah baku.",
        tingkat: "PAS / PAT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Fountain_pen_writing_%28literacy%29.jpg/330px-Fountain_pen_writing_%28literacy%29.jpg",
        altGambar: "Pena menulis di atas kertas untuk modul Pemahaman Bacaan & Menulis",
        jumlahBab: 4,
        jumlahSoal: 10,
        estimasiJam: 1.2,
        daftarBab: [
            { nomor: 1, judulBab: "Struktur Kalimat Baku", jumlahSoal: 5, estimasiMenit: 36 },
            { nomor: 2, judulBab: "Tanda Baca & Imbuhan", jumlahSoal: 5, estimasiMenit: 36 }
        ]
    },
    {
        id: "mod-bio-10",
        kodeSubtes: "BIO-10",
        subtes: "Sains",
        judul: "Biologi Sel & Genetika",
        deskripsi: "Struktur organel, transpor membran, pembelahan sel, dan pola pewarisan sifat Mendel.",
        tingkat: "PAS / PAT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Ukrainian_microscope_%28cropped%29.jpg/330px-Ukrainian_microscope_%28cropped%29.jpg",
        altGambar: "Mikroskop pengamatan sel laboratorium untuk modul Biologi Sel & Genetika",
        jumlahBab: 5,
        jumlahSoal: 12,
        estimasiJam: 1.6,
        daftarBab: [
            { nomor: 1, judulBab: "Sel & Transpor Membran", jumlahSoal: 6, estimasiMenit: 48 },
            { nomor: 2, judulBab: "Genetika & Persilangan", jumlahSoal: 6, estimasiMenit: 48 }
        ]
    },
    {
        id: "mod-geo-11",
        kodeSubtes: "GEO-11",
        subtes: "Soshum",
        judul: "Geografi Litosfer & SIG",
        deskripsi: "Dinamika lempeng, peta topografi, penginderaan jauh, dan analisis keruangan.",
        tingkat: "PAS / PAT",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Topographic_map_example.png/330px-Topographic_map_example.png",
        altGambar: "Contoh peta kontur topografi untuk modul Geografi Litosfer & SIG",
        jumlahBab: 4,
        jumlahSoal: 10,
        estimasiJam: 1.4,
        daftarBab: [
            { nomor: 1, judulBab: "Litosfer & Tenaga Geologi", jumlahSoal: 5, estimasiMenit: 42 },
            { nomor: 2, judulBab: "Peta & Sistem Informasi Geografis", jumlahSoal: 5, estimasiMenit: 42 }
        ]
    },
    {
        id: "mod-sos-12",
        kodeSubtes: "SOS-12",
        subtes: "Soshum",
        judul: "Sosiologi Perubahan Sosial",
        deskripsi: "Stratifikasi, mobilitas sosial, konflik integrasi, dan dampak globalisasi pada masyarakat.",
        tingkat: "Ujian Sekolah",
        isPriority: false,
        gambar: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Canton_Tower_20220626.jpg/330px-Canton_Tower_20220626.jpg",
        altGambar: "Kawasan perkotaan modern yang menggambarkan dinamika sosial untuk modul Sosiologi Perubahan Sosial",
        jumlahBab: 5,
        jumlahSoal: 12,
        estimasiJam: 1.7,
        daftarBab: [
            { nomor: 1, judulBab: "Mobilitas & Stratifikasi", jumlahSoal: 6, estimasiMenit: 51 },
            { nomor: 2, judulBab: "Perubahan Sosial & Globalisasi", jumlahSoal: 6, estimasiMenit: 51 }
        ]
    }
];

/**
 * Menormalkan struktur objek modul agar properti wajib selalu aman dibaca UI.
 * @param {Record<string, unknown>} rawModule
 */
function normalizeModule(rawModule) {
    const daftarBab = Array.isArray(rawModule?.daftarBab)
        ? rawModule.daftarBab.map((bab, index) => ({
            nomor: Number(bab?.nomor) || index + 1,
            judulBab: String(bab?.judulBab ?? `Bab ${index + 1}`),
            jumlahSoal: Number(bab?.jumlahSoal) || 0,
            estimasiMenit: Number(bab?.estimasiMenit) || 0
        }))
        : [];

    const judul = String(rawModule?.judul ?? "Modul Tanpa Judul");

    return {
        id: String(rawModule?.id ?? ""),
        kodeSubtes: String(rawModule?.kodeSubtes ?? "MOD"),
        subtes: String(rawModule?.subtes ?? "Umum"),
        judul,
        deskripsi: String(rawModule?.deskripsi ?? ""),
        tingkat: String(rawModule?.tingkat ?? "UTBK-SNBT"),
        isPriority: Boolean(rawModule?.isPriority),
        gambar: String(rawModule?.gambar ?? ""),
        altGambar: String(rawModule?.altGambar ?? `Ilustrasi modul ${judul}`),
        jumlahBab: Number(rawModule?.jumlahBab) || daftarBab.length,
        jumlahSoal: Number(rawModule?.jumlahSoal) || 0,
        estimasiJam: Number(rawModule?.estimasiJam) || 0,
        daftarBab
    };
}

/**
 * Menormalkan array modul dan menyaring entri tanpa id.
 * @param {unknown} rawList
 */
export function normalizeModules(rawList) {
    if (!Array.isArray(rawList)) {
        return [];
    }
    return rawList
        .map(normalizeModule)
        .filter((modul) => modul.id.length > 0);
}

/**
 * Mengembalikan salinan data cadangan lokal agar aman dari mutasi state.
 */
export function getFallbackModules() {
    return normalizeModules(FALLBACK_MODULES);
}

/**
 * Mengambil daftar modul dari file JSON lokal via Fetch API.
 * Melempar Error jika gagal (mis. CORS file:// atau HTTP non-OK) agar UI dapat menampilkan Error State.
 * @param {string} [url=MODULES_DATA_URL]
 */
export async function fetchModules(url = MODULES_DATA_URL) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
        throw new Error(`Gagal memuat ${url} (HTTP ${response.status}).`);
    }

    const payload = await response.json();
    const modules = normalizeModules(payload);

    if (modules.length === 0) {
        throw new Error(`Data modul pada ${url} kosong atau tidak valid.`);
    }

    return modules;
}
