/**
 * Modul rendering DOM untuk RakitSkill (menggunakan utility class Bootstrap 5.3.3 murni).
 */

import {
    appState,
    getFilteredModules,
    getTargetModules,
    getTargetStats,
    isTarget
} from "./state.js";

/**
 * Mengamankan teks dinamis sebelum disisipkan ke innerHTML.
 * @param {unknown} value
 */
export function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/**
 * Menghasilkan markup gambar kartu dengan rasio 16:9 dan fallback jika gagal dimuat.
 * @param {Record<string, any>} modul
 */
function renderCardImage(modul) {
    if (!modul.gambar) {
        return "";
    }

    return `
        <div class="ratio ratio-16x9 bg-body-secondary border-bottom overflow-hidden">
            <img
                src="${escapeHtml(modul.gambar)}"
                alt="${escapeHtml(modul.altGambar || modul.judul)}"
                class="w-100 h-100 object-fit-cover"
                loading="lazy"
            >
        </div>
    `;
}

/**
 * Merender kartu prioritas utama (kolom kiri layout asimetris desktop).
 * @param {Record<string, any>} modul
 */
function renderPriorityCard(modul) {
    const saved = isTarget(modul.id);
    const babPreview = modul.daftarBab
        .slice(0, 3)
        .map(
            (bab) => `
                <li class="list-group-item px-0 py-2 d-flex justify-content-between align-items-center small">
                    <span><span class="fw-semibold text-primary">Bab ${bab.nomor}.</span> ${escapeHtml(bab.judulBab)}</span>
                    <span class="text-secondary text-nowrap ms-2">${bab.jumlahSoal} soal</span>
                </li>
            `
        )
        .join("");

    return `
        <article class="card bg-white border rounded-2 h-100 overflow-hidden">
            ${renderCardImage(modul)}
            <div class="card-body d-flex flex-column p-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle">
                        ${modul.isPriority ? "PRIORITAS UTBK" : escapeHtml(modul.subtes.toUpperCase())}: ${escapeHtml(modul.kodeSubtes)}
                    </span>
                    <span class="badge bg-light text-dark border">${escapeHtml(modul.tingkat)}</span>
                </div>

                <h3 class="h4 fw-bold mb-2">${escapeHtml(modul.judul)}</h3>
                <p class="text-secondary small mb-3">${escapeHtml(modul.deskripsi)}</p>

                <div class="d-flex flex-wrap gap-2 small text-secondary fw-semibold mb-3">
                    <span class="badge bg-body-secondary text-dark border px-2 py-1">${modul.jumlahBab} Bab</span>
                    <span class="badge bg-body-secondary text-dark border px-2 py-1">${modul.jumlahSoal} Soal</span>
                    <span class="badge bg-body-secondary text-dark border px-2 py-1">Estimasi ${modul.estimasiJam} Jam</span>
                </div>

                ${
                    babPreview
                        ? `<ul class="list-group list-group-flush border-top border-bottom mb-4">${babPreview}</ul>`
                        : ""
                }

                <div class="mt-auto d-grid d-sm-flex gap-2">
                    <button
                        type="button"
                        class="btn btn-outline-secondary py-2 w-100"
                        data-action="preview-module"
                        data-module-id="${escapeHtml(modul.id)}"
                    >
                        Pratinjau Silabus
                    </button>
                    <button
                        type="button"
                        class="btn ${saved ? "btn-dark" : "btn-primary"} py-2 w-100 fw-semibold"
                        data-action="toggle-target"
                        data-module-id="${escapeHtml(modul.id)}"
                        aria-pressed="${saved}"
                    >
                        ${saved ? "Tersimpan di Target" : "+ Target Belajar"}
                    </button>
                </div>
            </div>
        </article>
    `;
}

/**
 * Merender kartu modul standar (grid 2x2 pendamping & baris lanjutan).
 * @param {Record<string, any>} modul
 */
function renderStandardCard(modul) {
    const saved = isTarget(modul.id);

    return `
        <article class="card bg-white border rounded-2 h-100 overflow-hidden">
            ${renderCardImage(modul)}
            <div class="card-body d-flex flex-column p-3">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle">
                        ${escapeHtml(modul.subtes)}: ${escapeHtml(modul.kodeSubtes)}
                    </span>
                    <span class="small text-secondary fw-semibold text-nowrap">
                        ${modul.jumlahBab} Bab • ${modul.estimasiJam} Jam
                    </span>
                </div>

                <h3 class="h6 fw-bold mb-2">${escapeHtml(modul.judul)}</h3>
                <p class="small text-secondary mb-3 flex-grow-1">${escapeHtml(modul.deskripsi)}</p>

                <div class="d-flex justify-content-between align-items-center small text-secondary mb-3">
                    <span>${modul.jumlahSoal} Soal Latihan</span>
                    <span class="badge bg-light text-dark border">${escapeHtml(modul.tingkat)}</span>
                </div>

                <div class="d-grid d-sm-flex gap-2 mt-auto">
                    <button
                        type="button"
                        class="btn btn-sm btn-outline-secondary py-2 w-100"
                        data-action="preview-module"
                        data-module-id="${escapeHtml(modul.id)}"
                    >
                        Pratinjau Bab
                    </button>
                    <button
                        type="button"
                        class="btn btn-sm ${saved ? "btn-dark" : "btn-primary"} py-2 w-100 fw-semibold"
                        data-action="toggle-target"
                        data-module-id="${escapeHtml(modul.id)}"
                        aria-pressed="${saved}"
                    >
                        ${saved ? "Tersimpan" : "+ Target"}
                    </button>
                </div>
            </div>
        </article>
    `;
}

/**
 * State 1 (R-27): Loading Skeleton memakai placeholder-glow bawaan Bootstrap.
 */
export function renderLoadingState() {
    const container = document.getElementById("catalog-container");
    if (!container) {
        return;
    }

    const smallSkeleton = `
        <div class="col-12 col-md-6">
            <div class="card bg-white border rounded-2 p-4 h-100 placeholder-glow">
                <span class="placeholder col-5 mb-2"></span>
                <span class="placeholder col-10 mb-3"></span>
                <span class="placeholder col-7 mb-4"></span>
                <span class="placeholder col-12 py-2"></span>
            </div>
        </div>
    `;

    container.innerHTML = `
        <div class="row g-4" aria-busy="true" aria-label="Memuat daftar modul">
            <div class="col-12 col-lg-6">
                <div class="card bg-white border rounded-2 h-100 p-4 placeholder-glow">
                    <span class="placeholder col-4 mb-3"></span>
                    <span class="placeholder col-9 mb-2"></span>
                    <span class="placeholder col-12 mb-4"></span>
                    <span class="placeholder col-6 mb-4"></span>
                    <span class="placeholder col-12 py-2"></span>
                </div>
            </div>
            <div class="col-12 col-lg-6">
                <div class="row g-4">
                    ${smallSkeleton.repeat(4)}
                </div>
            </div>
        </div>
    `;
}

/**
 * State 2 (R-27): Empty State saat filter/pencarian tidak menemukan modul.
 * @param {string} query
 */
export function renderEmptyState(query) {
    const container = document.getElementById("catalog-container");
    if (!container) {
        return;
    }

    const trimmed = query.trim();
    const headline = trimmed
        ? `Tidak ada modul yang cocok dengan kata kunci "${escapeHtml(trimmed)}".`
        : "Tidak ada modul yang cocok dengan kombinasi filter saat ini.";

    container.innerHTML = `
        <div class="card bg-white border rounded-2 p-5 text-center">
            <h3 class="h5 fw-bold mb-2">${headline}</h3>
            <p class="small text-secondary mb-4">
                Coba hapus filter subtes atau durasi, atau gunakan kata kunci mapel SMA seperti Matematika, Fisika, atau Literasi.
            </p>
            <div>
                <button type="button" class="btn btn-dark py-2 px-4" data-action="reset-filters">
                    Reset Semua Filter
                </button>
            </div>
        </div>
    `;
}

/**
 * State 3 (R-27): Error State saat fetch JSON gagal dengan tombol Muat Ulang & Data Cadangan.
 * @param {string} errorMessage
 */
export function renderErrorState(errorMessage) {
    const container = document.getElementById("catalog-container");
    if (!container) {
        return;
    }

    container.innerHTML = `
        <div class="alert alert-danger border rounded-2 p-4 text-center mb-0" role="alert">
            <h3 class="h5 fw-bold mb-2">Gagal memuat daftar modul dari data/modulBelajar.json</h3>
            <p class="small mb-4">
                ${escapeHtml(errorMessage || "Periksa koneksi lokal atau jalankan via Live Server.")}
                Data cadangan lokal tetap tersedia agar sesi belajar tetap berjalan.
            </p>
            <div class="d-flex flex-column flex-sm-row justify-content-center gap-2">
                <button type="button" class="btn btn-primary py-2 px-4" data-action="retry-fetch">
                    Muat Ulang Data
                </button>
                <button type="button" class="btn btn-outline-dark py-2 px-4" data-action="use-fallback">
                    Pakai Data Cadangan
                </button>
            </div>
        </div>
    `;
}

/**
 * Merender katalog modul secara asimetris (1 prioritas + 2x2 pendamping + sisa modul).
 * @param {Array<Record<string, any>>} modules
 */
export function renderCatalog(modules) {
    const container = document.getElementById("catalog-container");
    if (!container) {
        return;
    }

    if (modules.length === 0) {
        renderEmptyState(appState.query);
        return;
    }

    const [featured, ...rest] = modules;
    const companionFour = rest.slice(0, 4);
    const remaining = rest.slice(4);

    const asymmetricTop = `
        <div class="row g-4 align-items-stretch">
            <div class="col-12 ${companionFour.length > 0 ? "col-lg-6" : ""}">
                ${renderPriorityCard(featured)}
            </div>
            ${
                companionFour.length > 0
                    ? `
                        <div class="col-12 col-lg-6">
                            <div class="row g-4 h-100">
                                ${companionFour
                                    .map(
                                        (modul) => `
                                            <div class="col-12 col-md-6">
                                                ${renderStandardCard(modul)}
                                            </div>
                                        `
                                    )
                                    .join("")}
                            </div>
                        </div>
                    `
                    : ""
            }
        </div>
    `;

    const extraRows =
        remaining.length > 0
            ? `
                <div class="row g-4 mt-1">
                    ${remaining
                        .map(
                            (modul) => `
                                <div class="col-12 col-md-6 col-lg-4">
                                    ${renderStandardCard(modul)}
                                </div>
                            `
                        )
                        .join("")}
                </div>
            `
            : "";

    container.innerHTML = asymmetricTop + extraRows;
}

/**
 * Menyinkronkan tampilan kontrol filter (tab subtes, durasi, pencarian, sort) dengan appState.
 */
export function renderFilterControls() {
    const countAll = document.getElementById("count-all");
    if (countAll) {
        countAll.textContent = String(appState.modules.length);
    }

    const searchInput = document.getElementById("search-input");
    if (searchInput && searchInput.value !== appState.query) {
        searchInput.value = appState.query;
    }

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect && sortSelect.value !== appState.sortBy) {
        sortSelect.value = appState.sortBy;
    }

    document.querySelectorAll("#subtes-tabs [data-subtes]").forEach((btn) => {
        const isActive = btn.dataset.subtes === appState.subtes;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
    });

    document.querySelectorAll("#duration-filters [data-durasi]").forEach((btn) => {
        const isActive = btn.dataset.durasi === appState.durasi;
        btn.classList.toggle("btn-primary", isActive);
        btn.classList.toggle("btn-outline-secondary", !isActive);
        btn.setAttribute("aria-pressed", String(isActive));
    });
}

/**
 * Memperbarui teks indikator jumlah hasil pada Section 02.
 * @param {number} shownCount
 * @param {number} totalCount
 */
export function renderResultIndicator(shownCount, totalCount) {
    const indicator = document.getElementById("result-indicator");
    if (!indicator) {
        return;
    }

    if (appState.status === "loading") {
        indicator.textContent = "Memuat katalog modul...";
        return;
    }

    if (appState.status === "error") {
        indicator.textContent = "Gagal memuat katalog modul dari JSON lokal.";
        return;
    }

    const sourceLabel =
        appState.dataSource === "fallback"
            ? "Data Cadangan Lokal"
            : "data/modulBelajar.json";

    indicator.textContent = `Menampilkan ${shownCount} dari ${totalCount} modul (${sourceLabel})`;
}

/**
 * Mengisi konten Modal Pratinjau Silabus sesuai modul yang dipilih.
 * @param {Record<string, any>} modul
 */
export function renderModuleModal(modul) {
    if (!modul) {
        return;
    }

    const kodeEl = document.getElementById("modal-kode");
    const titleEl = document.getElementById("modalPreviewLabel");
    const bodyEl = document.getElementById("modal-preview-body");
    const toggleBtn = document.getElementById("modal-toggle-target");

    if (kodeEl) {
        kodeEl.textContent = `${modul.subtes.toUpperCase()} • ${modul.kodeSubtes}`;
    }

    if (titleEl) {
        titleEl.textContent = modul.judul;
    }

    if (bodyEl) {
        const babItems = modul.daftarBab
            .map(
                (bab) => `
                    <li class="list-group-item d-flex justify-content-between align-items-center py-3">
                        <div>
                            <div class="fw-semibold">${String(bab.nomor).padStart(2, "0")}. ${escapeHtml(bab.judulBab)}</div>
                        </div>
                        <span class="badge bg-body-secondary text-dark border text-nowrap ms-2">
                            ${bab.jumlahSoal} soal, ${bab.estimasiMenit} menit
                        </span>
                    </li>
                `
            )
            .join("");

        bodyEl.innerHTML = `
            ${
                modul.gambar
                    ? `
                        <div class="ratio ratio-16x9 bg-body-secondary border rounded-2 overflow-hidden mb-3">
                            <img
                                src="${escapeHtml(modul.gambar)}"
                                alt="${escapeHtml(modul.altGambar || modul.judul)}"
                                class="w-100 h-100 object-fit-cover"
                            >
                        </div>
                    `
                    : ""
            }
            <div class="d-flex flex-wrap gap-2 small fw-semibold mb-3">
                <span class="badge bg-light text-dark border px-3 py-2">${modul.jumlahBab} Bab</span>
                <span class="badge bg-light text-dark border px-3 py-2">${modul.jumlahSoal} Latihan Soal</span>
                <span class="badge bg-light text-dark border px-3 py-2">Estimasi ${modul.estimasiJam} Jam</span>
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">
                    Tingkat: ${escapeHtml(modul.tingkat)}
                </span>
            </div>
            <p class="text-secondary small mb-3">${escapeHtml(modul.deskripsi)}</p>
            <h3 class="h6 fw-bold mb-2">Rincian Bab Silabus</h3>
            <ul class="list-group">
                ${babItems || '<li class="list-group-item text-secondary small">Belum ada rincian bab.</li>'}
            </ul>
        `;
    }

    if (toggleBtn) {
        const saved = isTarget(modul.id);
        toggleBtn.dataset.moduleId = modul.id;
        toggleBtn.classList.toggle("btn-primary", !saved);
        toggleBtn.classList.toggle("btn-outline-danger", saved);
        toggleBtn.textContent = saved ? "Hapus dari Target Belajar" : "Simpan ke Target Belajar";
    }
}

/**
 * Merender badge navbar, progress bar, dan checklist di Offcanvas Target Belajar.
 */
export function renderTargetsUI() {
    const stats = getTargetStats();
    const targetModules = getTargetModules();

    const navBadge = document.getElementById("nav-target-badge");
    const offcanvasCount = document.getElementById("offcanvas-count");
    const progressText = document.getElementById("offcanvas-progress-text");
    const progressBar = document.getElementById("offcanvas-progress-bar");
    const progressWrap = document.getElementById("offcanvas-progress-bar-wrap");
    const listContainer = document.getElementById("offcanvas-target-list");
    const exportBtn = document.getElementById("btn-export-target");
    const resetBtn = document.getElementById("btn-reset-target");

    if (navBadge) {
        navBadge.textContent = String(stats.total);
    }

    if (offcanvasCount) {
        offcanvasCount.textContent = String(stats.total);
    }

    if (progressText) {
        progressText.textContent = `${stats.completed} dari ${stats.total} Modul Selesai (${stats.percentage}%)`;
    }

    if (progressBar) {
        progressBar.style.width = `${stats.percentage}%`;
    }

    if (progressWrap) {
        progressWrap.setAttribute("aria-valuenow", String(stats.percentage));
    }

    const isEmpty = stats.total === 0;
    if (exportBtn) {
        exportBtn.disabled = isEmpty;
    }
    if (resetBtn) {
        resetBtn.disabled = isEmpty;
    }

    if (!listContainer) {
        return;
    }

    if (isEmpty) {
        listContainer.innerHTML = `
            <div class="border rounded-2 p-4 text-center bg-body-tertiary">
                <p class="fw-semibold mb-1">Belum ada modul di Target Belajar</p>
                <p class="small text-secondary mb-0">
                    Klik tombol <strong>+ Target</strong> pada kartu modul untuk menyimpannya di browser.
                </p>
            </div>
        `;
        return;
    }

    if (targetModules.length === 0) {
        listContainer.innerHTML = `
            <div class="border rounded-2 p-3 text-center small text-secondary">
                Menunggu data modul dimuat untuk menampilkan rincian target tersimpan.
            </div>
        `;
        return;
    }

    listContainer.innerHTML = `
        <ul class="list-group">
            ${targetModules
                .map(
                    (modul) => `
                        <li class="list-group-item d-flex align-items-start gap-2 py-3">
                            <input
                                class="form-check-input mt-1 flex-shrink-0"
                                type="checkbox"
                                id="target-check-${escapeHtml(modul.id)}"
                                data-action="toggle-complete"
                                data-module-id="${escapeHtml(modul.id)}"
                                ${modul.completed ? "checked" : ""}
                            >
                            <div class="flex-grow-1">
                                <label
                                    class="form-check-label fw-semibold d-block ${
                                        modul.completed ? "text-decoration-line-through text-secondary" : ""
                                    }"
                                    for="target-check-${escapeHtml(modul.id)}"
                                >
                                    ${escapeHtml(modul.judul)}
                                </label>
                                <div class="small text-secondary">
                                    ${escapeHtml(modul.kodeSubtes)} • ${modul.estimasiJam} Jam • ${modul.jumlahSoal} Soal
                                </div>
                            </div>
                            <button
                                type="button"
                                class="btn btn-sm btn-outline-secondary py-1 px-2"
                                data-action="remove-target"
                                data-module-id="${escapeHtml(modul.id)}"
                                aria-label="Hapus ${escapeHtml(modul.judul)} dari target"
                            >
                                Hapus
                            </button>
                        </li>
                    `
                )
                .join("")}
        </ul>
    `;
}

/**
 * Merender seluruh antarmuka utama sesuai appState terkini.
 */
export function renderApp() {
    renderFilterControls();
    renderTargetsUI();

    if (appState.status === "loading") {
        renderLoadingState();
        renderResultIndicator(0, appState.modules.length);
        return;
    }

    if (appState.status === "error") {
        renderErrorState(appState.errorMessage);
        renderResultIndicator(0, appState.modules.length);
        return;
    }

    const filtered = getFilteredModules();
    renderCatalog(filtered);
    renderResultIndicator(filtered.length, appState.modules.length);

    if (appState.activeModalModuleId) {
        const activeModule = appState.modules.find((m) => m.id === appState.activeModalModuleId);
        if (activeModule) {
            renderModuleModal(activeModule);
        }
    }
}
