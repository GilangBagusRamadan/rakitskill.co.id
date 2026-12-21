/**
 * Validasi client-side Form Request Modul RakitSkill tanpa reload halaman.
 * Memakai kelas .is-invalid / .invalid-feedback dan atribut aria-invalid bawaan Bootstrap 5.3.3.
 */

import { escapeHtml } from "./render.js";
import { saveModuleRequest } from "./state.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Memvalidasi nilai input form usulan modul.
 * @param {{ nama: string, email: string, targetUjian: string, topik?: string }} values
 */
export function validateRequestValues(values) {
    const nama = String(values?.nama ?? "").trim();
    const email = String(values?.email ?? "").trim();
    const targetUjian = String(values?.targetUjian ?? "").trim();
    const topik = String(values?.topik ?? "").trim();

    const errors = {
        nama: nama.length >= 3 ? "" : "Nama lengkap wajib diisi minimal 3 karakter.",
        email: EMAIL_PATTERN.test(email)
            ? ""
            : "Masukkan format email yang valid (contoh: nama@email.com).",
        targetUjian: targetUjian.length > 0 ? "" : "Pilih salah satu target ujian."
    };

    const isValid = !errors.nama && !errors.email && !errors.targetUjian;

    return {
        isValid,
        errors,
        sanitized: {
            nama,
            email,
            targetUjian,
            topik
        }
    };
}

/**
 * Menerapkan status validasi Bootstrap dan atribut aksesibilitas pada elemen field.
 * @param {HTMLElement | null} fieldEl
 * @param {boolean} isValid
 * @param {string} [errorMessage=""]
 */
function setFieldValidity(fieldEl, isValid, errorMessage = "") {
    if (!fieldEl) {
        return;
    }

    fieldEl.classList.toggle("is-invalid", !isValid);
    fieldEl.classList.toggle("is-valid", isValid);
    fieldEl.setAttribute("aria-invalid", String(!isValid));

    const feedbackEl = fieldEl.parentElement?.querySelector(".invalid-feedback");
    if (feedbackEl && errorMessage) {
        feedbackEl.textContent = errorMessage;
    }
}

/**
 * Menghapus seluruh kelas status validasi pada daftar field.
 * @param {Array<HTMLElement | null>} fields
 */
function resetFieldStates(fields) {
    fields.forEach((fieldEl) => {
        if (!fieldEl) {
            return;
        }
        fieldEl.classList.remove("is-invalid", "is-valid");
        fieldEl.removeAttribute("aria-invalid");
    });
}

/**
 * Menampilkan alert status inline pada kontainer #request-alert.
 * @param {HTMLElement | null} alertEl
 * @param {"success" | "danger"} variant
 * @param {string} htmlMessage
 */
function showRequestAlert(alertEl, variant, htmlMessage) {
    if (!alertEl) {
        return;
    }

    alertEl.className = `alert alert-${variant} alert-dismissible fade show mb-4`;
    alertEl.innerHTML = `
        ${htmlMessage}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup notifikasi"></button>
    `;
}

/**
 * Menginisialisasi event listener validasi pada Form Request Modul.
 * @param {{ onSuccess?: (data: { nama: string, email: string, targetUjian: string, topik: string }) => void }} [options]
 */
export function initRequestFormValidation(options = {}) {
    const form = document.getElementById("request-form");
    if (!form) {
        return;
    }

    const namaInput = document.getElementById("req-nama");
    const emailInput = document.getElementById("req-email");
    const targetSelect = document.getElementById("req-target");
    const topikInput = document.getElementById("req-topik");
    const alertEl = document.getElementById("request-alert");

    const requiredFields = [namaInput, emailInput, targetSelect];

    const readFormValues = () => ({
        nama: namaInput?.value ?? "",
        email: emailInput?.value ?? "",
        targetUjian: targetSelect?.value ?? "",
        topik: topikInput?.value ?? ""
    });

    const validateSingleField = (fieldKey, fieldEl) => {
        const { errors } = validateRequestValues(readFormValues());
        const message = errors[fieldKey] ?? "";
        setFieldValidity(fieldEl, message === "", message);
        return message === "";
    };

    if (namaInput) {
        namaInput.addEventListener("input", () => {
            if (namaInput.classList.contains("is-invalid") || namaInput.value.trim().length >= 3) {
                validateSingleField("nama", namaInput);
            }
        });
        namaInput.addEventListener("blur", () => validateSingleField("nama", namaInput));
    }

    if (emailInput) {
        emailInput.addEventListener("input", () => {
            if (
                emailInput.classList.contains("is-invalid") ||
                EMAIL_PATTERN.test(emailInput.value.trim())
            ) {
                validateSingleField("email", emailInput);
            }
        });
        emailInput.addEventListener("blur", () => validateSingleField("email", emailInput));
    }

    if (targetSelect) {
        targetSelect.addEventListener("change", () => validateSingleField("targetUjian", targetSelect));
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const result = validateRequestValues(readFormValues());

        setFieldValidity(namaInput, !result.errors.nama, result.errors.nama);
        setFieldValidity(emailInput, !result.errors.email, result.errors.email);
        setFieldValidity(targetSelect, !result.errors.targetUjian, result.errors.targetUjian);

        if (!result.isValid) {
            if (alertEl) {
                alertEl.className = "d-none";
                alertEl.innerHTML = "";
            }
            const firstInvalid = requiredFields.find((el) => el?.classList.contains("is-invalid"));
            firstInvalid?.focus();
            return;
        }

        saveModuleRequest(result.sanitized);

        const topikText = result.sanitized.topik
            ? ` (Topik: <strong>${escapeHtml(result.sanitized.topik)}</strong>)`
            : "";

        showRequestAlert(
            alertEl,
            "success",
            `<div class="fw-semibold mb-1">Usulan modul berhasil dicatat!</div>
             <div class="small mb-0">
                Terima kasih, <strong>${escapeHtml(result.sanitized.nama)}</strong>.
                Usulan untuk target <strong>${escapeHtml(result.sanitized.targetUjian)}</strong>${topikText}
                tersimpan di peramban (<code>${escapeHtml(result.sanitized.email)}</code>).
             </div>`
        );

        form.reset();
        resetFieldStates(requiredFields);

        if (typeof options.onSuccess === "function") {
            options.onSuccess(result.sanitized);
        }
    });
}
