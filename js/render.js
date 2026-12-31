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
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-2 border-bottom">
                    <span class="small fw-bold text-primary text-uppercase">
                        ${modul.isPriority ? "Prioritas UTBK" : escapeHtml(modul.subtes)}: ${escapeHtml(modul.kodeSubtes)}
                    </span>
                    <span class="small fw-semibold text-secondary">${escapeHtml(modul.tingkat)}</span>
                </div>

                <h3 class="h4 fw-bold mb-2">${escapeHtml(modul.judul)}</h3>
                <p class="text-secondary small mb-3">${escapeHtml(modul.deskripsi)}</p>

                <div class="small text-secondary fw-medium mb-3">
                    ${modul.jumlahBab} Bab <span class="text-body-tertiary px-1">|</span> ${modul.jumlahSoal} Soal <span class="text-body-tertiary px-1">|</span> Estimasi ${modul.estimasiJam} Jam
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
                <div class="d-flex justify-content-between align-items-center gap-2 pb-2 mb-2 border-bottom">
                    <span class="small fw-bold text-primary text-uppercase">
                        ${escapeHtml(modul.subtes)}: ${escapeHtml(modul.kodeSubtes)}
                    </span>
                    <span class="small text-secondary fw-medium text-nowrap">
                        ${modul.jumlahBab} Bab · ${modul.estimasiJam} Jam
                    </span>
                </div>

                <h3 class="h6 fw-bold mb-2">${escapeHtml(modul.judul)}</h3>
                <p class="small text-secondary mb-3 flex-grow-1">${escapeHtml(modul.deskripsi)}</p>

                <div class="d-flex justify-content-between align-items-center small text-secondary mb-3">
                    <span>${modul.jumlahSoal} Soal Latihan</span>
                    <span class="fw-medium">${escapeHtml(modul.tingkat)}</span>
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

function renderQuizBlock(modul) {
    const quiz = modul.kuisModul;
    if (!quiz || !Array.isArray(quiz.soal) || quiz.soal.length === 0) {
        return `
            <div class="border rounded-2 p-3 bg-body-tertiary small text-secondary">
                Kuis untuk modul ini belum tersedia.
            </div>
        `;
    }

    const quizState = appState.quizStateByModuleId?.[modul.id] || {
        index: 0,
        answers: {},
        score: 0,
        finished: false
    };
    const total = quiz.soal.length;
    const currentIndex = Math.min(quizState.index || 0, total - 1);
    const currentSoal = quiz.soal[currentIndex];
    const selectedAnswer = quizState.answers?.[currentSoal.id];
    const hasAnswered = typeof selectedAnswer === "number";
    const isCorrect = hasAnswered && selectedAnswer === currentSoal.jawabanIndex;
    const isFinished = Boolean(quizState.finished);

    if (isFinished) {
        const score = Number(quizState.score || 0);
        return `
            <div class="border rounded-2 p-3 bg-white" data-quiz-root data-module-id="${escapeHtml(modul.id)}">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                        <h3 class="h6 fw-bold mb-1">Kuis Modul</h3>
                        <p class="small text-secondary mb-0">${escapeHtml(quiz.deskripsi || "Kuis pemahaman modul.")}</p>
                    </div>
                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${total} Soal</span>
                </div>
                <div class="alert alert-success mb-3" role="status">
                    <div class="fw-semibold">Kuis selesai</div>
                    <div class="small mb-0">Skor kamu: <strong>${score}</strong> dari <strong>${total}</strong> benar.</div>
                </div>
                <button type="button" class="btn btn-outline-primary btn-sm" data-action="quiz-restart" data-module-id="${escapeHtml(modul.id)}">
                    Ulangi Kuis
                </button>
            </div>
        `;
    }

    const optionsHtml = currentSoal.opsi
        .map((opsi, idx) => {
            const optionId = `quiz-${escapeHtml(modul.id)}-${escapeHtml(currentSoal.id)}-${idx}`;
            const checked = selectedAnswer === idx ? "checked" : "";
            const disabled = hasAnswered ? "disabled" : "";
            let stateClass = "border";
            if (hasAnswered && idx === currentSoal.jawabanIndex) {
                stateClass = "border-success bg-success-subtle";
            } else if (hasAnswered && idx === selectedAnswer && !isCorrect) {
                stateClass = "border-danger bg-danger-subtle";
            }
            return `
                <div class="form-check ${stateClass} rounded-2 p-2 ps-4 mb-2">
                    <input class="form-check-input" type="radio" name="quiz-${escapeHtml(modul.id)}-${escapeHtml(currentSoal.id)}" id="${optionId}" value="${idx}" data-action="quiz-answer" data-module-id="${escapeHtml(modul.id)}" data-question-id="${escapeHtml(currentSoal.id)}" data-option-index="${idx}" ${checked} ${disabled}>
                    <label class="form-check-label ms-1" for="${optionId}">
                        <span class="fw-semibold me-1">${String.fromCharCode(65 + idx)}.</span>${escapeHtml(opsi)}
                    </label>
                </div>
            `;
        })
        .join("");

    const feedbackHtml = hasAnswered
        ? `
            <div class="alert ${isCorrect ? "alert-success" : "alert-warning"} mt-3 mb-0" role="status">
                <div class="fw-semibold">${isCorrect ? "Benar." : "Belum tepat."}</div>
                <div class="small">${escapeHtml(currentSoal.pembahasan || "")}</div>
            </div>
        `
        : `<p class="small text-secondary mt-3 mb-0">Pilih jawaban untuk melihat pembahasan.</p>`;

    const isLast = currentIndex >= total - 1;
    const nextLabel = isLast ? "Lihat Skor" : "Soal Berikutnya";

    return `
        <div class="border rounded-2 p-3 bg-white" data-quiz-root data-module-id="${escapeHtml(modul.id)}">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                    <h3 class="h6 fw-bold mb-1">Kuis Modul</h3>
                    <p class="small text-secondary mb-0">${escapeHtml(quiz.deskripsi || "Cek pemahamanmu setelah mempelajari bab.")}</p>
                </div>
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle">${currentIndex + 1}/${total}</span>
            </div>
            <div class="progress mb-3" role="progressbar" aria-label="Progres kuis" aria-valuenow="${currentIndex + (hasAnswered ? 1 : 0)}" aria-valuemin="0" aria-valuemax="${total}" style="height: 8px;">
                <div class="progress-bar" style="width: ${Math.round(((currentIndex + (hasAnswered ? 1 : 0)) / total) * 100)}%;"></div>
            </div>
            <p class="fw-semibold mb-3">${currentIndex + 1}. ${escapeHtml(currentSoal.pertanyaan)}</p>
            <form>
                ${optionsHtml}
            </form>
            ${feedbackHtml}
            <div class="d-flex justify-content-end mt-3">
                <button type="button" class="btn btn-primary btn-sm" data-action="quiz-next" data-module-id="${escapeHtml(modul.id)}" ${hasAnswered ? "" : "disabled"}>
                    ${nextLabel}
                </button>
            </div>
        </div>
    `;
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
        kodeEl.textContent = `${modul.subtes.toUpperCase()} - ${modul.kodeSubtes}`;
    }

    if (titleEl) {
        titleEl.textContent = modul.judul;
    }

    if (bodyEl) {
        const accordionId = `bab-accordion-${escapeHtml(modul.id)}`;
        const babItems = (modul.daftarBab || [])
            .map((bab, idx) => {
                const itemId = `${accordionId}-${bab.nomor || idx + 1}`;
                const headingId = `${itemId}-heading`;
                const collapseId = `${itemId}-collapse`;
                const isFirst = idx === 0;
                const videoUrl = bab.videoUrl || "";
                const videoTitle = bab.videoTitle || `Video ${bab.judulBab || "Bab"}`;
                const sumber = bab.sumber || "YouTube";
                const videoBlock = videoUrl
                    ? `
                        <div class="ratio ratio-16x9 bg-dark rounded-2 overflow-hidden mb-2">
                            <iframe
                                src="${escapeHtml(videoUrl)}"
                                title="${escapeHtml(videoTitle)}"
                                loading="lazy"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerpolicy="strict-origin-when-cross-origin"
                                allowfullscreen></iframe>
                        </div>
                        <div class="small text-secondary">
                            <span class="fw-semibold">Sumber video:</span> ${escapeHtml(sumber)}
                        </div>
                    `
                    : `<div class="small text-secondary">Video pembelajaran untuk bab ini belum tersedia.</div>`;

                return `
                    <div class="accordion-item">
                        <h3 class="accordion-header" id="${headingId}">
                            <button class="accordion-button ${isFirst ? "" : "collapsed"} py-3" type="button" data-bs-toggle="collapse" data-bs-target="#${collapseId}" aria-expanded="${isFirst ? "true" : "false"}" aria-controls="${collapseId}">
                                <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center w-100 gap-1 pe-2">
                                    <span class="fw-semibold">${String(bab.nomor).padStart(2, "0")}. ${escapeHtml(bab.judulBab)}</span>
                                    <span class="badge bg-body-secondary text-dark border text-nowrap">${bab.jumlahSoal} soal, ${bab.estimasiMenit} menit</span>
                                </div>
                            </button>
                        </h3>
                        <div id="${collapseId}" class="accordion-collapse collapse ${isFirst ? "show" : ""}" aria-labelledby="${headingId}" data-bs-parent="#${accordionId}">
                            <div class="accordion-body">
                                <p class="small text-secondary mb-2">Tonton video materi bab ini, lalu lanjutkan ke bab berikutnya.</p>
                                ${videoBlock}
                            </div>
                        </div>
                    </div>
                `;
            })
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
            <div class="mb-4">
                <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <h3 class="h6 fw-bold mb-0">Rincian Bab &amp; Video Pembelajaran</h3>
                    <span class="small text-secondary">${(modul.daftarBab || []).length} bab</span>
                </div>
                <div class="accordion" id="${accordionId}">
                    ${babItems || '<div class="border rounded-2 p-3 text-secondary small">Belum ada rincian bab.</div>'}
                </div>
            </div>
            <div>
                <h3 class="h6 fw-bold mb-2">Kuis Pemahaman (Mencakup Semua Bab)</h3>
                ${renderQuizBlock(modul)}
            </div>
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
