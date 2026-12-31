/**
 * Manajemen state terpusat (appState) dan persistensi localStorage untuk RakitSkill.
 * Seluruh operasi JSON.parse / localStorage dibungkus try/catch agar aman dari data rusak
 * atau pembatasan penyimpanan browser.
 */

export const TARGETS_STORAGE_KEY = "rakitskill_targets_v1";
export const REQUESTS_STORAGE_KEY = "rakitskill_requests_v1";

export const DEFAULT_FILTERS = {
    query: "",
    subtes: "Semua",
    durasi: "semua",
    sortBy: "priority"
};

export const appState = {
    modules: [],
    status: "loading", // "loading" | "ready" | "error"
    errorMessage: "",
    dataSource: "json", // "json" | "fallback"
    query: DEFAULT_FILTERS.query,
    subtes: DEFAULT_FILTERS.subtes,
    durasi: DEFAULT_FILTERS.durasi,
    sortBy: DEFAULT_FILTERS.sortBy,
    targets: [], // Array<{ id: string, completed: boolean, addedAt: string }>
    activeModalModuleId: null,
    quizStateByModuleId: {}
};

/**
 * Membaca daftar target belajar dari localStorage dengan fallback aman [].
 * @returns {Array<{ id: string, completed: boolean, addedAt: string }>}
 */
export function loadTargets() {
    try {
        const raw = window.localStorage.getItem(TARGETS_STORAGE_KEY);
        if (!raw) {
            return [];
        }

        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .filter((item) => item && typeof item.id === "string" && item.id.trim().length > 0)
            .map((item) => ({
                id: item.id.trim(),
                completed: Boolean(item.completed),
                addedAt: typeof item.addedAt === "string" ? item.addedAt : new Date().toISOString()
            }));
    } catch {
        return [];
    }
}

/**
 * Menyimpan daftar target belajar ke localStorage secara aman.
 * @param {Array<{ id: string, completed: boolean, addedAt: string }>} targets
 * @returns {boolean}
 */
export function saveTargets(targets) {
    try {
        const safeList = Array.isArray(targets) ? targets : [];
        window.localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify(safeList));
        return true;
    } catch {
        return false;
    }
}

/**
 * Menginisialisasi appState dengan memuat data target tersimpan dari localStorage.
 */
export function initState() {
    appState.targets = loadTargets();
    return appState;
}

/**
 * Memperbarui daftar modul yang dimuat serta status sumber data.
 * @param {Array<Record<string, any>>} modules
 * @param {"json" | "fallback"} [dataSource="json"]
 */
export function setModules(modules, dataSource = "json") {
    appState.modules = Array.isArray(modules) ? modules : [];
    appState.dataSource = dataSource;
    appState.status = "ready";
    appState.errorMessage = "";
}

/**
 * Mengatur state saat loading atau terjadi error fetch.
 * @param {"loading" | "ready" | "error"} status
 * @param {string} [errorMessage=""]
 */
export function setLoadStatus(status, errorMessage = "") {
    appState.status = status;
    appState.errorMessage = errorMessage;
}

/**
 * Mengembalikan entri target untuk ID modul tertentu jika ada.
 * @param {string} moduleId
 */
export function getTargetEntry(moduleId) {
    return appState.targets.find((item) => item.id === moduleId) ?? null;
}

/**
 * Mengecek apakah modul sudah tersimpan di Target Belajar.
 * @param {string} moduleId
 */
export function isTarget(moduleId) {
    return getTargetEntry(moduleId) !== null;
}

/**
 * Menambah atau menghapus modul dari Target Belajar dan menyinkronkan ke localStorage.
 * @param {string} moduleId
 * @returns {boolean} true jika ditambahkan, false jika dihapus
 */
export function toggleTarget(moduleId) {
    if (!moduleId) {
        return false;
    }

    const exists = isTarget(moduleId);
    if (exists) {
        appState.targets = appState.targets.filter((item) => item.id !== moduleId);
        saveTargets(appState.targets);
        return false;
    }

    appState.targets = [
        ...appState.targets,
        {
            id: moduleId,
            completed: false,
            addedAt: new Date().toISOString()
        }
    ];
    saveTargets(appState.targets);
    return true;
}

/**
 * Mengubah status selesai pada modul di Target Belajar.
 * @param {string} moduleId
 * @param {boolean} completed
 */
export function setTargetCompleted(moduleId, completed) {
    appState.targets = appState.targets.map((item) =>
        item.id === moduleId ? { ...item, completed: Boolean(completed) } : item
    );
    saveTargets(appState.targets);
}

/**
 * Menghapus seluruh daftar Target Belajar dari state dan localStorage.
 */
export function resetTargets() {
    appState.targets = [];
    try {
        window.localStorage.removeItem(TARGETS_STORAGE_KEY);
    } catch {
        saveTargets([]);
    }
}

/**
 * Menghitung statistik progres Target Belajar.
 * @returns {{ total: number, completed: number, percentage: number }}
 */
export function getTargetStats() {
    const total = appState.targets.length;
    if (total === 0) {
        return { total: 0, completed: 0, percentage: 0 };
    }

    const completed = appState.targets.filter((item) => item.completed).length;
    const percentage = Math.round((completed / total) * 100);
    return { total, completed, percentage };
}

/**
 * Menggabungkan daftar target dengan detail modul dari appState.modules.
 */
export function getTargetModules() {
    return appState.targets
        .map((target) => {
            const modul = appState.modules.find((item) => item.id === target.id);
            if (!modul) {
                return null;
            }
            return {
                ...modul,
                completed: target.completed,
                addedAt: target.addedAt
            };
        })
        .filter(Boolean);
}

/**
 * Mengatur ulang seluruh filter katalog ke nilai awal.
 */
export function resetFilters() {
    appState.query = DEFAULT_FILTERS.query;
    appState.subtes = DEFAULT_FILTERS.subtes;
    appState.durasi = DEFAULT_FILTERS.durasi;
    appState.sortBy = DEFAULT_FILTERS.sortBy;
}

/**
 * Mengecek apakah modul cocok dengan filter durasi belajar.
 * @param {number} estimasiJam
 * @param {string} durasiFilter
 */
function matchesDuration(estimasiJam, durasiFilter) {
    switch (durasiFilter) {
        case "lt2":
            return estimasiJam < 2;
        case "2to3":
            return estimasiJam >= 2 && estimasiJam <= 3;
        case "gt3":
            return estimasiJam > 3;
        case "semua":
        default:
            return true;
    }
}

/**
 * Menyaring dan mengurutkan appState.modules berdasarkan query, subtes, durasi, dan sortBy.
 */
export function getFilteredModules() {
    const normalizedQuery = appState.query.trim().toLowerCase();

    const filtered = appState.modules.filter((modul) => {
        const matchSubtes =
            appState.subtes === "Semua" ||
            modul.subtes.toLowerCase() === appState.subtes.toLowerCase();

        if (!matchSubtes) {
            return false;
        }

        if (!matchesDuration(modul.estimasiJam, appState.durasi)) {
            return false;
        }

        if (!normalizedQuery) {
            return true;
        }

        const babMatch = modul.daftarBab.some((bab) =>
            bab.judulBab.toLowerCase().includes(normalizedQuery)
        );

        return (
            modul.judul.toLowerCase().includes(normalizedQuery) ||
            modul.kodeSubtes.toLowerCase().includes(normalizedQuery) ||
            modul.subtes.toLowerCase().includes(normalizedQuery) ||
            modul.deskripsi.toLowerCase().includes(normalizedQuery) ||
            babMatch
        );
    });

    return [...filtered].sort((a, b) => {
        switch (appState.sortBy) {
            case "duration-asc":
                return a.estimasiJam - b.estimasiJam;
            case "duration-desc":
                return b.estimasiJam - a.estimasiJam;
            case "questions-desc":
                return b.jumlahSoal - a.jumlahSoal;
            case "title-asc":
                return a.judul.localeCompare(b.judul, "id");
            case "priority":
            default:
                if (a.isPriority !== b.isPriority) {
                    return a.isPriority ? -1 : 1;
                }
                return 0;
        }
    });
}

/**
 * Membaca riwayat usulan modul dari localStorage secara aman.
 */
export function loadModuleRequests() {
    try {
        const raw = window.localStorage.getItem(REQUESTS_STORAGE_KEY);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

/**
 * Menyimpan usulan modul baru dari form request ke localStorage secara aman.
 * @param {{ nama: string, email: string, targetUjian: string, topik: string }} requestData
 */
export function saveModuleRequest(requestData) {
    try {
        const existing = loadModuleRequests();
        const next = [
            ...existing,
            {
                ...requestData,
                submittedAt: new Date().toISOString()
            }
        ];
        window.localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(next));
        return true;
    } catch {
        return false;
    }
}
