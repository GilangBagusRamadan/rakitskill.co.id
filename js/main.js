/**
 * Entry point utama RakitSkill.
 * Menghubungkan pengambilan data, state localStorage, rendering DOM, overlay Bootstrap, dan validasi form.
 */

import { fetchModules, getFallbackModules } from "./data.js";
import { renderApp, renderModuleModal } from "./render.js";
import {
    appState,
    getTargetModules,
    getTargetStats,
    initState,
    resetFilters,
    resetTargets,
    setLoadStatus,
    setModules,
    setTargetCompleted,
    toggleTarget
} from "./state.js";
import { initRequestFormValidation } from "./validation.js";

let previewModalInstance = null;

/**
 * Memuat daftar modul dari JSON lokal dan menangani Error State jika gagal.
 */
async function loadCatalogData() {
    setLoadStatus("loading");
    renderApp();

    try {
        const modules = await fetchModules();
        setModules(modules, "json");
        renderApp();
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : "Terjadi kesalahan saat mengambil data modul.";
        setLoadStatus("error", message);
        renderApp();
    }
}

/**
 * Membuka Modal Pratinjau Silabus untuk modul tertentu.
 * @param {string} moduleId
 */
function openModulePreview(moduleId) {
    const modul = appState.modules.find((item) => item.id === moduleId);
    if (!modul) {
        return;
    }

    appState.activeModalModuleId = modul.id;
    renderModuleModal(modul);

    if (previewModalInstance) {
        previewModalInstance.show();
    }
}

/**
 * Mengekspor daftar Target Belajar dan progres saat ini ke berkas .txt.
 */
function exportTargetSummary() {
    const targetModules = getTargetModules();
    if (targetModules.length === 0) {
        return;
    }

    const stats = getTargetStats();
    const lines = [
        "RAKITSKILL — RINGKASAN TARGET BELAJAR",
        `Tanggal Ekspor: ${new Date().toLocaleString("id-ID")}`,
        `Progres: ${stats.completed} dari ${stats.total} Modul Selesai (${stats.percentage}%)`,
        "",
        "Daftar Modul:"
    ];

    targetModules.forEach((modul, index) => {
        const status = modul.completed ? "[Selesai]" : "[Belum Selesai]";
        lines.push(
            `${index + 1}. ${status} ${modul.judul} (${modul.kodeSubtes} | ${modul.subtes} | ${modul.estimasiJam} Jam | ${modul.jumlahSoal} Soal)`
        );
    });

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rakitskill-target-belajar.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

/**
 * Mendaftarkan seluruh event listener UI.
 */
function bindEvents() {
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
        searchInput.addEventListener("input", (event) => {
            appState.query = event.target.value;
            renderApp();
        });
    }

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
        sortSelect.addEventListener("change", (event) => {
            appState.sortBy = event.target.value;
            renderApp();
        });
    }

    const subtesTabs = document.getElementById("subtes-tabs");
    if (subtesTabs) {
        subtesTabs.addEventListener("click", (event) => {
            const btn = event.target.closest("[data-subtes]");
            if (!btn) {
                return;
            }
            appState.subtes = btn.dataset.subtes || "Semua";
            renderApp();
        });
    }

    const durationFilters = document.getElementById("duration-filters");
    if (durationFilters) {
        durationFilters.addEventListener("click", (event) => {
            const btn = event.target.closest("[data-durasi]");
            if (!btn) {
                return;
            }
            appState.durasi = btn.dataset.durasi || "semua";
            renderApp();
        });
    }

    const catalogContainer = document.getElementById("catalog-container");
    if (catalogContainer) {
        catalogContainer.addEventListener("click", (event) => {
            const actionEl = event.target.closest("[data-action]");
            if (!actionEl) {
                return;
            }

            const { action, moduleId } = actionEl.dataset;

            if (action === "preview-module" && moduleId) {
                openModulePreview(moduleId);
                return;
            }

            if (action === "toggle-target" && moduleId) {
                toggleTarget(moduleId);
                renderApp();
                return;
            }

            if (action === "reset-filters") {
                resetFilters();
                renderApp();
                return;
            }

            if (action === "retry-fetch") {
                loadCatalogData();
                return;
            }

            if (action === "use-fallback") {
                setModules(getFallbackModules(), "fallback");
                renderApp();
            }
        });
    }

    const modalToggleBtn = document.getElementById("modal-toggle-target");
    if (modalToggleBtn) {
        modalToggleBtn.addEventListener("click", () => {
            const moduleId = modalToggleBtn.dataset.moduleId || appState.activeModalModuleId;
            if (!moduleId) {
                return;
            }
            toggleTarget(moduleId);
            renderApp();
        });
    }

    const modalEl = document.getElementById("modalPreview");
    if (modalEl) {
        if (window.bootstrap?.Modal) {
            previewModalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
        }
        modalEl.addEventListener("hidden.bs.modal", () => {
            appState.activeModalModuleId = null;
            modalEl.querySelectorAll("iframe").forEach((frame) => {
                const src = frame.getAttribute("src");
                if (src) {
                    frame.setAttribute("src", src);
                }
            });
        });

        modalEl.addEventListener("change", (event) => {
            const answerInput = event.target.closest('[data-action="quiz-answer"]');
            if (!answerInput) {
                return;
            }
            const { moduleId, questionId, optionIndex } = answerInput.dataset;
            const modul = appState.modules.find((item) => item.id === moduleId);
            const quiz = modul?.kuisModul;
            if (!modul || !quiz || !Array.isArray(quiz.soal)) {
                return;
            }
            const soal = quiz.soal.find((item) => item.id === questionId);
            if (!soal) {
                return;
            }

            const prev = appState.quizStateByModuleId[moduleId] || {
                index: 0,
                answers: {},
                score: 0,
                finished: false
            };
            if (typeof prev.answers[questionId] === "number") {
                return;
            }

            const selected = Number(optionIndex);
            if (!Number.isInteger(selected) || selected < 0 || selected >= soal.opsi.length) {
                return;
            }

            const answers = { ...prev.answers, [questionId]: selected };
            const score = quiz.soal.reduce((acc, item) => acc + (answers[item.id] === item.jawabanIndex ? 1 : 0), 0);
            appState.quizStateByModuleId[moduleId] = { ...prev, answers, score };
            renderModuleModal(modul);
        });

        modalEl.addEventListener("click", (event) => {
            const nextBtn = event.target.closest('[data-action="quiz-next"]');
            if (nextBtn) {
                const { moduleId } = nextBtn.dataset;
                const modul = appState.modules.find((item) => item.id === moduleId);
                const quiz = modul?.kuisModul;
                if (!modul || !quiz || !Array.isArray(quiz.soal) || quiz.soal.length === 0) {
                    return;
                }
                const prev = appState.quizStateByModuleId[moduleId] || {
                    index: 0,
                    answers: {},
                    score: 0,
                    finished: false
                };
                const currentSoal = quiz.soal[Math.min(prev.index || 0, quiz.soal.length - 1)];
                if (typeof prev.answers[currentSoal.id] !== "number") {
                    return;
                }

                const nextIndex = (prev.index || 0) + 1;
                const finished = nextIndex >= quiz.soal.length;
                const score = quiz.soal.reduce((acc, item) => acc + (prev.answers[item.id] === item.jawabanIndex ? 1 : 0), 0);
                appState.quizStateByModuleId[moduleId] = {
                    ...prev,
                    index: finished ? prev.index : nextIndex,
                    score,
                    finished
                };
                renderModuleModal(modul);
                return;
            }

            const restartBtn = event.target.closest('[data-action="quiz-restart"]');
            if (!restartBtn) {
                return;
            }
            const { moduleId } = restartBtn.dataset;
            const modul = appState.modules.find((item) => item.id === moduleId);
            if (!modul) {
                return;
            }
            appState.quizStateByModuleId[moduleId] = {
                index: 0,
                answers: {},
                score: 0,
                finished: false
            };
            renderModuleModal(modul);
        });
    }

    const targetListEl = document.getElementById("offcanvas-target-list");
    if (targetListEl) {
        targetListEl.addEventListener("change", (event) => {
            const checkbox = event.target.closest('[data-action="toggle-complete"]');
            if (!checkbox) {
                return;
            }
            const moduleId = checkbox.dataset.moduleId;
            if (!moduleId) {
                return;
            }
            setTargetCompleted(moduleId, checkbox.checked);
            renderApp();
        });

        targetListEl.addEventListener("click", (event) => {
            const removeBtn = event.target.closest('[data-action="remove-target"]');
            if (!removeBtn) {
                return;
            }
            const moduleId = removeBtn.dataset.moduleId;
            if (!moduleId) {
                return;
            }
            toggleTarget(moduleId);
            renderApp();
        });
    }

    const exportBtn = document.getElementById("btn-export-target");
    if (exportBtn) {
        exportBtn.addEventListener("click", exportTargetSummary);
    }

    const navbarNav = document.getElementById("navbarNav");
    const navLinks = navbarNav
        ? Array.from(navbarNav.querySelectorAll('.nav-link[href^="#"]'))
        : [];

    const setActiveNavLink = (sectionId) => {
        navLinks.forEach((link) => {
            const isActive = link.getAttribute("href") === `#${sectionId}`;
            link.classList.toggle("active", isActive);
            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    };

    if (navLinks.length > 0) {
        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                const href = link.getAttribute("href") || "";
                const sectionId = href.startsWith("#") ? href.slice(1) : "";
                if (sectionId) {
                    setActiveNavLink(sectionId);
                }

                if (window.innerWidth >= 992 || !navbarNav.classList.contains("show")) {
                    return;
                }
                const collapseInstance = window.bootstrap?.Collapse?.getInstance(navbarNav);
                if (collapseInstance) {
                    collapseInstance.hide();
                } else {
                    navbarNav.classList.remove("show");
                }
            });
        });

        const sectionIds = ["hero", ...navLinks
            .map((link) => (link.getAttribute("href") || "").slice(1))
            .filter(Boolean)];
        const sections = sectionIds
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        const syncActiveNav = () => {
            const offset = 140;
            let currentId = "hero";
            sections.forEach((section) => {
                const rect = section.getBoundingClientRect();
                if (rect.top <= offset && rect.bottom > offset) {
                    currentId = section.id;
                }
            });
            const hasMatchingLink = navLinks.some((link) => link.getAttribute("href") === `#${currentId}`);
            if (hasMatchingLink) {
                setActiveNavLink(currentId);
            } else {
                navLinks.forEach((link) => {
                    link.classList.remove("active");
                    link.removeAttribute("aria-current");
                });
            }
        };

        window.addEventListener("scroll", syncActiveNav, { passive: true });
        syncActiveNav();
    }

    const resetBtn = document.getElementById("btn-reset-target");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (appState.targets.length === 0) {
                return;
            }
            const confirmed = window.confirm(
                "Kosongkan semua modul di Target Belajar? Progres tersimpan di browser akan dihapus."
            );
            if (!confirmed) {
                return;
            }
            resetTargets();
            renderApp();
        });
    }
}

/**
 * Inisialisasi aplikasi saat DOM siap.
 */
function initApp() {
    initState();
    bindEvents();
    initRequestFormValidation();
    loadCatalogData();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}
