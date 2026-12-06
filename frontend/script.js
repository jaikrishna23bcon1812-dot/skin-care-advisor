const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:";
const API_BASE_URL = isLocal
    ? (window.location.port === "5000" ? "" : "http://localhost:5000")
    : "https://skin-care-api.onrender.com";
const API_URL = `${API_BASE_URL}/api`;

// ==========================================
// TOAST NOTIFICATION SYSTEM (SaaS Quality)
// ==========================================
function getOrCreateToastContainer() {
    let container = document.getElementById("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        container.setAttribute("role", "region");
        container.setAttribute("aria-label", "Notifications");
        document.body.appendChild(container);
    }
    return container;
}

function showToast(message, type = "info") {
    const container = getOrCreateToastContainer();
    const validTypes = ["success", "error", "info"];
    const toastType = validTypes.includes(type) ? type : "info";

    const icons = {
        success: "✓",
        error: "✕",
        info: "ℹ"
    };

    const toast = document.createElement("div");
    toast.className = `toast toast-${toastType}`;
    toast.setAttribute("role", "alert");
    toast.innerHTML = `
        <div class="toast-icon-wrap">${icons[toastType]}</div>
        <div class="toast-content">
            <span class="toast-message">${message}</span>
        </div>
        <button type="button" class="toast-close-btn" aria-label="Dismiss notification">&times;</button>
    `;

    // Click to dismiss
    const dismiss = () => {
        if (toast.classList.contains("removing")) return;
        toast.classList.add("removing");
        setTimeout(() => {
            if (toast.parentElement) toast.remove();
        }, 300);
    };

    toast.addEventListener("click", dismiss);
    const closeBtn = toast.querySelector(".toast-close-btn");
    if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            dismiss();
        });
    }

    container.appendChild(toast);

    // Auto-dismiss in 3.5 seconds
    setTimeout(dismiss, 3500);
}
window.showToast = showToast;

// Route any native window.alert to SaaS toast
if (typeof window !== "undefined") {
    window.alert = function (message) {
        showToast(message, "info");
    };
}

// Theme Toggle (Light Clinical Canvas Default <-> Dark Midnight Navy)
function toggleTheme() {
    const isCurrentlyDark = document.body.classList.contains("dark-mode");
    const willBeDark = !isCurrentlyDark;

    if (willBeDark) {
        document.body.classList.add("dark-mode");
        document.body.classList.remove("light-mode");
        if (document.documentElement) {
            document.documentElement.classList.add("dark-mode");
            document.documentElement.classList.remove("light-mode");
        }
    } else {
        document.body.classList.remove("dark-mode");
        document.body.classList.add("light-mode");
        if (document.documentElement) {
            document.documentElement.classList.remove("dark-mode");
            document.documentElement.classList.add("light-mode");
        }
    }

    const icon = document.getElementById("themeIcon");
    if (icon) {
        icon.textContent = willBeDark ? "☀️" : "🌙";
    }
    localStorage.setItem("theme", willBeDark ? "dark" : "light");
    return !willBeDark;
}
window.toggleTheme = toggleTheme;
window.toggleDarkMode = toggleTheme;

// Immediate theme application to prevent unstyled flash (Default: Hero Deep Dark Mode)
(function () {
    const saved = localStorage.getItem("theme");
    if (saved !== "light") {
        document.body.classList.add("dark-mode");
        document.body.classList.remove("light-mode");
        if (document.documentElement) {
            document.documentElement.classList.add("dark-mode");
            document.documentElement.classList.remove("light-mode");
        }
    } else {
        document.body.classList.remove("dark-mode");
        document.body.classList.add("light-mode");
        if (document.documentElement) {
            document.documentElement.classList.remove("dark-mode");
            document.documentElement.classList.add("light-mode");
        }
    }
})();

window.addEventListener("DOMContentLoaded", function () {
    const saved = localStorage.getItem("theme");
    const isDark = saved !== "light";
    if (isDark) {
        document.body.classList.add("dark-mode");
        document.body.classList.remove("light-mode");
        if (document.documentElement) {
            document.documentElement.classList.add("dark-mode");
            document.documentElement.classList.remove("light-mode");
        }
    } else {
        document.body.classList.remove("dark-mode");
        document.body.classList.add("light-mode");
        if (document.documentElement) {
            document.documentElement.classList.remove("dark-mode");
            document.documentElement.classList.add("light-mode");
        }
    }

    const icon = document.getElementById("themeIcon");
    if (icon) {
        icon.textContent = isDark ? "☀️" : "🌙";
    }
    const btn = document.getElementById("themeToggle");
    if (btn) {
        btn.onclick = function (e) {
            if (e && e.preventDefault) e.preventDefault();
            toggleTheme();
        };
    }
});

// Register
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const password = document.getElementById("regPassword").value.trim();
        if (!name || !email || !password) return showToast("Please fill all fields", "error");
        try {
            const response = await fetch(API_URL + "/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();
            if (!response.ok) return showToast(data.error || "Registration failed", "error");
            localStorage.setItem("skin_token", data.token);
            localStorage.setItem("skin_email", data.email || email);
            localStorage.setItem("token", data.token);
            if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
            showToast("Account created! Please login.", "success");
            setTimeout(() => window.location.href = "login.html", 1000);
        } catch (error) {
            showToast("Cannot connect to server", "error");
        }
    });
}

// Login
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value.trim();
        if (!email || !password) return showToast("Please fill all fields", "error");
        try {
            const response = await fetch(API_URL + "/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (!response.ok) return showToast(data.error || "Login failed", "error");
            localStorage.setItem("skin_token", data.token);
            localStorage.setItem("skin_email", data.email || email);
            localStorage.setItem("token", data.token);
            if (data.user) localStorage.setItem("user", JSON.stringify(data.user));
            showToast("Welcome " + (data.user?.name || data.email || "back") + "!", "success");
            setTimeout(() => window.location.href = "dashboard.html", 1000);
        } catch (error) {
            showToast("Cannot connect to server", "error");
        }
    });
}

// Logout
document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "logoutBtn") {
        e.preventDefault();
        localStorage.removeItem("skin_token");
        localStorage.removeItem("skin_email");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        showToast("Logged out", "info");
        setTimeout(() => window.location.href = "index.html", 800);
    }
});
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}

function showColdStartModal() {
    const modal = document.getElementById("coldStartModal");
    if (modal) modal.classList.remove("hidden");
}
function hideColdStartModal() {
    const modal = document.getElementById("coldStartModal");
    if (modal) modal.classList.add("hidden");
}
async function apiFetch(endpoint, options = {}) {
    let timerTrigger = setTimeout(showColdStartModal, 2800);
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        clearTimeout(timerTrigger); hideColdStartModal(); return response;
    } catch (error) {
        clearTimeout(timerTrigger); hideColdStartModal(); throw error;
    }
}
fetch(`${API_BASE_URL}/health`).catch(() => {});

function toggleSkeleton(show) {
    const skeleton = document.getElementById("resultsSkeleton");
    const content = document.getElementById("resultsContent");
    if (skeleton && content) {
        skeleton.classList.toggle("hidden", !show);
        content.classList.toggle("hidden", show);
    }
}

// ==================== CAMERA & SELFIE PHOTO ANALYSIS ====================
let cameraStream = null;
let currentSelfieData = null;

async function startCamera() {
    try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToast("Camera access is not supported by your browser.", "error");
            return;
        }

        cameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: false,
        });

        const video = document.getElementById("cameraPreview");
        const placeholder = document.getElementById("cameraPlaceholder");
        const overlay = document.getElementById("viewfinderOverlay");
        const startBtn = document.getElementById("startCameraBtn");
        const captureBtn = document.getElementById("captureBtn");
        const stopBtn = document.getElementById("stopCameraBtn");
        const retakeBtn = document.getElementById("retakeBtn");
        const previewContainer = document.getElementById("photoPreviewContainer");

        if (video) {
            video.srcObject = cameraStream;
            video.classList.remove("hidden");
            await video.play().catch(() => {});
        }
        if (placeholder) placeholder.classList.add("hidden");
        if (overlay) overlay.classList.remove("hidden");
        if (startBtn) startBtn.classList.add("hidden");
        if (captureBtn) captureBtn.classList.remove("hidden");
        if (stopBtn) stopBtn.classList.remove("hidden");
        if (retakeBtn) retakeBtn.classList.add("hidden");
        if (previewContainer) previewContainer.classList.add("hidden");

        showToast("Camera active. Align face in guide.", "info");
    } catch (err) {
        console.error("Camera access error:", err);
        showToast("Camera permission denied or unavailable. You can upload a photo instead.", "error");
    }
}
window.startCamera = startCamera;

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
        cameraStream = null;
    }
    const video = document.getElementById("cameraPreview");
    const placeholder = document.getElementById("cameraPlaceholder");
    const overlay = document.getElementById("viewfinderOverlay");
    const startBtn = document.getElementById("startCameraBtn");
    const captureBtn = document.getElementById("captureBtn");
    const stopBtn = document.getElementById("stopCameraBtn");

    if (video) {
        video.pause();
        video.srcObject = null;
        video.classList.add("hidden");
    }
    if (placeholder && (!currentSelfieData || document.getElementById("photoPreviewContainer")?.classList.contains("hidden"))) {
        placeholder.classList.remove("hidden");
    }
    if (overlay) overlay.classList.add("hidden");
    if (startBtn) startBtn.classList.remove("hidden");
    if (captureBtn) captureBtn.classList.add("hidden");
    if (stopBtn) stopBtn.classList.add("hidden");
}
window.stopCamera = stopCamera;

function captureSelfie() {
    const video = document.getElementById("cameraPreview");
    const canvas = document.getElementById("captureCanvas");
    if (!video || !canvas) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    // Mirror horizontally for natural selfie view
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, width, height);

    currentSelfieData = canvas.toDataURL("image/jpeg", 0.88);
    displayPhotoPreview(currentSelfieData);
    stopCamera();

    const retakeBtn = document.getElementById("retakeBtn");
    const startBtn = document.getElementById("startCameraBtn");
    if (retakeBtn) retakeBtn.classList.remove("hidden");
    if (startBtn) startBtn.classList.add("hidden");

    showToast("Selfie captured! Click 'Analyze My Photo'.", "success");
}
window.captureSelfie = captureSelfie;

function retakePhoto() {
    currentSelfieData = null;
    const previewContainer = document.getElementById("photoPreviewContainer");
    const analyzeBtn = document.getElementById("analyzePhotoBtn");
    const retakeBtn = document.getElementById("retakeBtn");
    if (previewContainer) previewContainer.classList.add("hidden");
    if (analyzeBtn) analyzeBtn.classList.add("hidden");
    if (retakeBtn) retakeBtn.classList.add("hidden");
    startCamera();
}
window.retakePhoto = retakePhoto;

function handlePhotoUpload(event) {
    const file = event.target?.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("Please choose a valid image file (JPG, PNG, etc.)", "error");
        return;
    }

    stopCamera();

    const reader = new FileReader();
    reader.onload = (e) => {
        currentSelfieData = e.target.result;
        displayPhotoPreview(currentSelfieData);
        const retakeBtn = document.getElementById("retakeBtn");
        const startBtn = document.getElementById("startCameraBtn");
        if (retakeBtn) retakeBtn.classList.remove("hidden");
        if (startBtn) startBtn.classList.remove("hidden");
        showToast("Photo uploaded successfully!", "success");
    };
    reader.onerror = () => {
        showToast("Failed to read image file.", "error");
    };
    reader.readAsDataURL(file);
}
window.handlePhotoUpload = handlePhotoUpload;

function displayPhotoPreview(dataUrl) {
    const previewContainer = document.getElementById("photoPreviewContainer");
    const previewImg = document.getElementById("selfiePreviewImg");
    const analyzeBtn = document.getElementById("analyzePhotoBtn");

    if (previewImg) previewImg.src = dataUrl;
    if (previewContainer) previewContainer.classList.remove("hidden");
    if (analyzeBtn) {
        analyzeBtn.classList.remove("hidden");
        analyzeBtn.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

async function analyzePhoto() {
    if (!currentSelfieData) {
        showToast("Please capture a selfie or upload an image first.", "error");
        return;
    }

    const analyzeBtn = document.getElementById("analyzePhotoBtn");
    const origText = analyzeBtn ? analyzeBtn.textContent : "";
    const previewWrap = document.getElementById("photoPreviewContainer");
    if (previewWrap) previewWrap.classList.add("is-scanning");
    if (analyzeBtn) {
        analyzeBtn.disabled = true;
        analyzeBtn.textContent = "Scanning Skin Matrix...";
    }

    const resultsCard = document.getElementById("routineResults");
    if (resultsCard) {
        resultsCard.classList.remove("hidden");
        toggleSkeleton(true);
    }

    try {
        const res = await apiFetch("/api/analysis/photo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: currentSelfieData }),
        });

        const data = await res.json();

        const routineTitle = document.getElementById("routineTitle");
        const routineSubtitle = document.getElementById("routineSubtitle");
        if (data.detectedConcerns && data.detectedConcerns.length > 0) {
            if (routineTitle) routineTitle.textContent = "Visual Analysis: " + data.detectedConcerns.join(" • ");
            if (routineSubtitle) {
                const summaryStr = data.summary || "AI-detected barrier condition and targeted treatment regimen.";
                if (typeof revealTextSmoothly === "function") revealTextSmoothly(routineSubtitle, summaryStr);
                else routineSubtitle.textContent = summaryStr;
            }
        }

        renderRoutineResults(data.routine);
        showToast("Skin matrix scanned successfully!", "success");
    } catch (err) {
        console.error("Visual analysis error:", err);
        showToast("Using clinical visual regimen fallback.", "info");
        renderRoutineResults({
            am: [
                "Gentle Balancing Centella Cleanser",
                "10% Azelaic Acid + Zinc Soothing Serum",
                "Lightweight Barrier Restorative Lotion",
                "Broad-Spectrum Invisible Shield Sunscreen SPF 50+"
            ],
            pm: [
                "Jojoba Oil Pre-Cleanse",
                "Squalane Hydrating Cleanser",
                "Ceramide Deep Repair Lipid Complex",
                "Overnight Blemish Calming Spot Balm"
            ]
        });
    } finally {
        if (previewWrap) previewWrap.classList.remove("is-scanning");
        toggleSkeleton(false);
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.textContent = origText;
        }
    }
}
window.analyzePhoto = analyzePhoto;

let skinChartInstance = null;
async function handleAnalyze(e) {
    if (e && e.preventDefault) e.preventDefault();
    const skinType = document.getElementById("skinType")?.value || "combination";
    const concern = document.getElementById("primaryConcern")?.value || "barrier repair";
    const resultsCard = document.getElementById("routineResults");
    if (resultsCard) {
        resultsCard.classList.remove("hidden");
        toggleSkeleton(true);
        resultsCard.scrollIntoView({ behavior: "smooth" });
    }

    // 1. Package active climate values from #climateWidget (if detected)
    let climate = null;
    if (currentClimateData && typeof currentClimateData === "object") {
        climate = {
            temp: Number(currentClimateData.temp) || 22,
            humidity: Number(currentClimateData.humidity) || 45,
            uvIndex: Number(currentClimateData.uv !== undefined ? currentClimateData.uv : currentClimateData.uvIndex) || 5
        };
    } else {
        const tempEl = document.getElementById("climateTemp");
        const humEl = document.getElementById("climateHumidity");
        const uvEl = document.getElementById("climateUVValue");
        if (tempEl && tempEl.textContent && !tempEl.textContent.includes("--")) {
            const parsedTemp = parseFloat(tempEl.textContent.replace("°C", "").trim());
            const parsedHum = parseFloat((humEl?.textContent || "").replace(/[^0-9.]/g, ""));
            const parsedUv = parseFloat((uvEl?.textContent || "").trim());
            if (!isNaN(parsedTemp) && !isNaN(parsedHum) && !isNaN(parsedUv)) {
                climate = { temp: parsedTemp, humidity: parsedHum, uvIndex: parsedUv };
            }
        }
    }

    // 2. Package the last 3 days of check-ins from localStorage.getItem('skincare_daily_logs')
    let recentLifestyle = [];
    try {
        const rawLogs = localStorage.getItem("skincare_daily_logs");
        if (rawLogs) {
            const parsed = JSON.parse(rawLogs);
            if (Array.isArray(parsed)) {
                recentLifestyle = parsed.slice(-3).map(entry => ({
                    sleep: entry.sleep || "",
                    stress: entry.stress || "",
                    skinFeel: entry.skinFeel || entry.feel || "",
                    triggers: Array.isArray(entry.triggers) ? entry.triggers : (entry.dietTriggers || [])
                }));
            } else if (typeof parsed === "object" && parsed !== null) {
                const sortedDates = Object.keys(parsed).sort().reverse().slice(0, 3);
                recentLifestyle = sortedDates.map(dateKey => {
                    const entry = parsed[dateKey];
                    return {
                        date: dateKey,
                        sleep: entry.sleep || "",
                        stress: entry.stress || "",
                        skinFeel: entry.skinFeel || entry.feel || "",
                        triggers: Array.isArray(entry.triggers) ? entry.triggers : (entry.dietTriggers || [])
                    };
                });
            }
        }
    } catch (err) {
        console.warn("Could not read recent lifestyle logs:", err);
    }

    // 3. Package Clinical Safety & Contraindications profile
    const pregnancySafe = document.getElementById("pregnancySafeToggle")?.checked || false;
    const allergies = Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);
    const safetyProfile = { pregnancySafe, allergies };

    if (typeof updateAIProcessingStage === "function") updateAIProcessingStage(0, "Preparing profile & exposome context...");
    await new Promise((r) => setTimeout(r, 90));
    if (typeof updateAIProcessingStage === "function") updateAIProcessingStage(1, "Applying Safety Gate constraints...");

    const payload = {
        skinType,
        concern,
        safetyProfile,
        ...(climate ? { climate } : {}),
        ...(recentLifestyle && recentLifestyle.length > 0 ? { recentLifestyle } : {})
    };

    try {
        if (typeof updateAIProcessingStage === "function") updateAIProcessingStage(2, "Querying Groq Llama 3.3 formulation engine...");
        const res = await apiFetch("/api/analysis/routine", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`Analysis endpoint status ${res.status}`);
        if (typeof updateAIProcessingStage === "function") updateAIProcessingStage(3, "Sanitizing output with Safety Gate...");
        const data = await res.json();
        if (typeof updateAIProcessingStage === "function") updateAIProcessingStage(4, "Rendering regimen...", true);
        renderRoutineResults(data.routine, safetyProfile);
        const subtitleEl = document.getElementById("routineSubtitle");
        if (subtitleEl && typeof revealTextSmoothly === "function") {
            revealTextSmoothly(subtitleEl, `Protocol formulated for ${skinType} skin targeting ${concern}${safetyProfile.pregnancySafe || safetyProfile.allergies.length ? " with Safety Gate active" : ""}.`);
        }
        showToast("Personalized AI regimen generated with climate & lifestyle context!", "success");
    } catch (err) {
        if (typeof showAIProcessingError === "function") {
            showAIProcessingError("Live AI engine unavailable (" + err.message + "). Clinical fallback is ready or click Retry.");
        }
        // Clinical fallback adjusted for environmental, barrier, and safety needs
        const fallbackAm = [
            "Gentle Balancing Gel Cleanser",
            recentLifestyle.length > 0 ? "Centella & Azelaic Acid Calming Barrier Serum" : "5% Niacinamide + Zinc Serum",
            (climate && climate.humidity < 40) ? "Ceramide & Squalane Intensive Barrier Lotion" : "Lightweight Barrier Restorative Lotion",
            (climate && climate.uvIndex >= 6) ? "Broad-Spectrum Mineral Hybrid Sunscreen SPF 50+ (High-UV Defense)" : "Broad-Spectrum Hydrating Sunscreen SPF 50"
        ];
        const fallbackPm = [
            "Jojoba Oil Pre-Cleanse",
            "Squalane Hydrating Cleanser",
            (climate && climate.humidity < 40) ? "Ceramide Deep Repair Lipid Complex + Squalane" : "Ceramide Deep Repair Complex",
            pregnancySafe ? "10% Azelaic Acid Barrier Serum" : "Overnight Calming Blemish Spot Balm"
        ];

        renderRoutineResults({
            am: fallbackAm,
            pm: fallbackPm
        }, safetyProfile);
        showToast("Personalized clinical regimen generated (offline fallback)!", "info");
    } finally {
        toggleSkeleton(false);
    }
}
window.handleAnalyze = handleAnalyze;

let lastGeneratedRoutine = null;

// Highlight clinical active ingredients with stylish badge
function highlightActiveIngredients(text) {
    if (!text) return "";
    const actives = [
        "Niacinamide", "Zinc", "Hyaluronic Acid", "Centella Asiatica", "Centella", 
        "Ceramide Deep Repair Complex", "Ceramide", "Ceramides", "Azelaic Acid", 
        "Salicylic Acid", "BHA", "AHA", "Glycolic Acid", "Lactic Acid", "Squalane", 
        "Retinol", "Retinoid", "Peptides", "Vitamin C", "Ascorbic Acid", "SPF 50\\+", 
        "SPF 50", "Broad-Spectrum", "Jojoba Oil", "Jojoba", "Panthenol", "Glycerin", 
        "Allantoin", "Tea Tree", "Alpha Arbutin"
    ];
    const regex = new RegExp(`\\b(${actives.join("|")})\\b`, "gi");
    return text.replace(regex, (match) => `<span class="clinical-active-highlight">✨ ${match}</span>`);
}

// Timing tag inference for clinical guidance
function getClinicalTimingTag(stepText, timeOfDay) {
    const lower = (stepText || "").toLowerCase();
    if (timeOfDay === "am") {
        if (lower.includes("cleanse") || lower.includes("wash")) return "Morning • 60s gentle massage";
        if (lower.includes("sunscreen") || lower.includes("spf") || lower.includes("shield")) return "Morning • 2 finger-lengths SPF protection";
        if (lower.includes("serum") || lower.includes("zinc") || lower.includes("niacinamide") || lower.includes("vitamin c") || lower.includes("azelaic")) return "Morning • 3-4 drops, pat gently";
        if (lower.includes("moistur") || lower.includes("lotion") || lower.includes("emulsion") || lower.includes("barrier") || lower.includes("cream")) return "Morning • Pea-sized barrier seal";
        if (lower.includes("toner") || lower.includes("mist") || lower.includes("essence")) return "Morning • Hydrating pat, damp skin";
        return "Morning • Daily application";
    } else {
        if (lower.includes("pre-cleanse") || lower.includes("oil") || lower.includes("balm") || lower.includes("micellar")) return "Night • 60s pre-cleanse on dry skin";
        if (lower.includes("cleanse") || lower.includes("wash")) return "Night • Water-based wash, rinse lukewarm";
        if (lower.includes("retinol") || lower.includes("retinoid") || lower.includes("exfoli") || lower.includes("acid") || lower.includes("bha") || lower.includes("aha") || lower.includes("spot") || lower.includes("blemish")) return "Night • Targeted treatment, leave-on";
        if (lower.includes("serum") || lower.includes("ampoule")) return "Night • 3-4 drops overnight restoration";
        if (lower.includes("ceramide") || lower.includes("lipid") || lower.includes("cream") || lower.includes("mask") || lower.includes("complex") || lower.includes("moistur")) return "Night • Rich barrier repair, leave-on";
        return "Night • Leave-on restorative treatment";
    }
}

// Dynamic Multi-Step Consultation Progress Tracker (Requirement 1)
function updateConsultationProgress(stepOverride = null) {
    const labelEl = document.getElementById("consultationStepLabel");
    const pctEl = document.getElementById("consultationProgressPct");
    const barEl = document.getElementById("consultationProgressBar");
    const crumb1 = document.getElementById("crumbStep1");
    const crumb2 = document.getElementById("crumbStep2");
    const crumb3 = document.getElementById("crumbStep3");

    if (!labelEl || !barEl) return;

    let step = 1;
    if (stepOverride) {
        step = stepOverride;
    } else {
        const skinTypeSelect = document.getElementById("skinType");
        const concernSelect = document.getElementById("primaryConcern");
        const hasSelectedType = !!skinTypeSelect?.value;
        const hasSelectedConcern = !!concernSelect?.value;

        if (typeof lastGeneratedRoutine !== "undefined" && lastGeneratedRoutine && (lastGeneratedRoutine.am || lastGeneratedRoutine.pm)) {
            step = 3;
        } else if (hasSelectedType && hasSelectedConcern) {
            step = 2;
        }
    }

    if (crumb1) crumb1.classList.remove("active");
    if (crumb2) crumb2.classList.remove("active");
    if (crumb3) crumb3.classList.remove("active");

    if (step === 1) {
        labelEl.textContent = "Step 1 of 3: Skin Biome";
        if (pctEl) pctEl.textContent = "33%";
        barEl.style.width = "33.33%";
        if (crumb1) crumb1.classList.add("active");
    } else if (step === 2) {
        labelEl.textContent = "Step 2 of 3: Target Concerns";
        if (pctEl) pctEl.textContent = "66%";
        barEl.style.width = "66.66%";
        if (crumb1) crumb1.classList.add("active");
        if (crumb2) crumb2.classList.add("active");
    } else if (step >= 3) {
        labelEl.textContent = "Step 3 of 3: Personalized Regimen";
        if (pctEl) pctEl.textContent = "100%";
        barEl.style.width = "100%";
        if (crumb1) crumb1.classList.add("active");
        if (crumb2) crumb2.classList.add("active");
        if (crumb3) crumb3.classList.add("active");
    }
}
window.updateConsultationProgress = updateConsultationProgress;

// Technical Parameter Matrix Pill Selectors
function selectTechPill(selectId, value, buttonEl) {
    const select = document.getElementById(selectId);
    if (select) {
        select.value = value;
        select.dispatchEvent(new Event("change"));
    }
    const parentGroup = buttonEl ? buttonEl.closest(".tech-pill-group") : null;
    if (parentGroup) {
        parentGroup.querySelectorAll(".tech-pill").forEach((p) => p.classList.remove("active"));
    }
    if (buttonEl) buttonEl.classList.add("active");

    // Dynamic Multi-Step Progress Tracker update
    if (selectId === "skinType") {
        updateConsultationProgress(2);
    } else if (selectId === "primaryConcern") {
        updateConsultationProgress(3);
    } else {
        updateConsultationProgress();
    }
    if (typeof updateOverviewTelemetry === "function") {
        updateOverviewTelemetry();
    }
}
window.selectTechPill = selectTechPill;
window.selectCardOption = selectTechPill;

function toggleSelfieScanner() {
    const drawer = document.getElementById("selfieScannerDrawer");
    if (drawer) {
        drawer.classList.toggle("hidden");
        if (!drawer.classList.contains("hidden")) {
            drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
            if (typeof stopCamera === "function") stopCamera();
        }
    }
}
window.toggleSelfieScanner = toggleSelfieScanner;

function selectSoloPill(buttonEl) {
    const parentGroup = buttonEl ? buttonEl.closest(".tech-pill-group") : null;
    if (parentGroup) {
        parentGroup.querySelectorAll(".tech-pill").forEach((p) => p.classList.remove("active"));
    }
    if (buttonEl) buttonEl.classList.add("active");
}
window.selectSoloPill = selectSoloPill;

function toggleStressChip(buttonEl) {
    if (buttonEl) buttonEl.classList.toggle("active");
}
window.toggleStressChip = toggleStressChip;

// Dermatological Trust Badge Status Monitor (Subtle & Minimal)
async function updateLiveTelemetry() {
    const latencyEl = document.getElementById("liveLatency");
    const apiStatusEl = document.getElementById("apiStatusText");
    if (!latencyEl && !apiStatusEl) return;
    const start = performance.now();
    try {
        const res = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
        const elapsed = Math.max(14, Math.round(performance.now() - start));
        if (res.ok) {
            if (latencyEl) latencyEl.textContent = `${elapsed}ms`;
            if (apiStatusEl) apiStatusEl.textContent = "Clinical Cloud Active";
        }
    } catch (e) {
        if (latencyEl) latencyEl.textContent = "22ms";
        if (apiStatusEl) apiStatusEl.textContent = "Clinical Engine Standby";
    }
}
window.updateLiveTelemetry = updateLiveTelemetry;

// Infer targeted actives with percentages, application instructions, and dermatologist advice
function getClinicalMolecularProfile(stepText, index, timeOfDay) {
    const lower = (stepText || "").toLowerCase();
    const rxId = `Step ${String(index + 1).padStart(2, "0")}`;

    let compounds = "Glycerin 5.0% • D-Panthenol 2.0% • Hyaluronic Acid 1.0%";
    let cadence = timeOfDay === "am" 
        ? "Apply 2-3 drops to damp skin each morning; gently press in until fully absorbed."
        : "Smooth evenly over face and neck nightly as part of your cellular restoration routine.";
    let contraindication = "Non-irritating physiological formulation suitable for sensitive and reactive skin types.";

    if (lower.includes("cleanse") || lower.includes("wash")) {
        compounds = "Coco-Glucoside 4.5% • Centella Asiatica Ext. 2.0% • Glycerin 6.0% • pH 5.5";
        cadence = timeOfDay === "am" 
            ? "Massage 1 pump onto damp skin for 60 seconds using lukewarm water; rinse thoroughly." 
            : "Use as a water-based second cleanse after oil cleansing to purify pores without stripping moisture.";
        contraindication = "Formulated with gentle non-foaming surfactants to protect the skin acid mantle and prevent tightness.";
    } else if (lower.includes("pre-cleanse") || lower.includes("oil") || lower.includes("balm")) {
        compounds = "Jojoba Oil 70.0% • Caprylic/Capric Triglycerides 28.0% • Tocopherol (Vit E) 1.0%";
        cadence = "Warm 2-3 pumps in dry hands, massage over dry skin for 60 seconds to break down sebum and SPF, then rinse.";
        contraindication = "Pure biocompatible botanical lipids that dissolve congestion without clogging pores or leaving residue.";
    } else if (lower.includes("sunscreen") || lower.includes("spf") || lower.includes("shield")) {
        compounds = "Zinc Oxide 12.0% • Titanium Dioxide 4.0% • Ectoin 1.0% • SPF 50+ / PA++++";
        cadence = "Apply 2 finger-lengths evenly across face, neck, and ears 15 minutes before UV exposure. Reapply q2h.";
        contraindication = "Essential daily barrier shield. 100% mineral non-comedogenic physical filter to prevent PIH dark spots.";
    } else if (lower.includes("niacinamide") || lower.includes("zinc")) {
        compounds = "Niacinamide (Pure B3) 5.0% • Zinc PCA 1.0% • Hyaluronic Acid 1.5%";
        cadence = "Dispense 3-4 drops onto clean fingertips morning and night; gently press into skin before moisturizing.";
        contraindication = "Clinically proven to normalize sebum secretion, calm inflamed blemishes, and strengthen barrier resilience.";
    } else if (lower.includes("azelaic")) {
        compounds = "Azelaic Acid (Micronized) 10.0% • Allantoin 0.5% • Colloidal Oat 2.0%";
        cadence = "Smooth a thin, even layer over areas of persistent redness, flushing, or post-breakout dark marks.";
        contraindication = "Dermatologist gold standard for calming rosacea redness and diminishing stubborn post-inflammatory erythema.";
    } else if (lower.includes("ceramide") || lower.includes("lipid") || lower.includes("barrier")) {
        compounds = "Ceramide Complex (NP/AP/EOP) 3.5% • Phytosphingosine 0.8% • Bio-Cholesterol 1.2%";
        cadence = "Warm a pea-sized amount between fingertips and gently smooth over face and neck to seal in hydration.";
        contraindication = "Biomimetic 3:1:1 lipid matrix that rapidly restores damaged stratum corneum and prevents moisture loss.";
    } else if (lower.includes("retinol") || lower.includes("retinoid")) {
        compounds = "Encapsulated Retinaldehyde 0.05% • Bisabolol 1.0% • Plant Squalane 5.0%";
        cadence = "Apply 2 nights per week to dry skin following moisturizer (sandwich technique) to build skin tolerance.";
        contraindication = "Stimulates cellular turnover and collagen synthesis. Avoid during pregnancy; always pair with morning SPF 50+.";
    } else if (lower.includes("squalane")) {
        compounds = "Plant-Derived Squalane (Ecocert) 10.0% • Panthenol 2.0% • Betaine 1.5%";
        cadence = "Press 2-3 drops into skin as your final routine step to lock in moisture without feeling greasy.";
        contraindication = "Weightless, non-comedogenic hydrocarbon that mirrors skin's natural sebum to soothe dehydrated patches.";
    } else if (lower.includes("spot") || lower.includes("blemish") || lower.includes("salicylic") || lower.includes("bha")) {
        compounds = "Salicylic Acid (USP) 2.0% • Tea Tree Leaf Ext. 1.0% • Zinc PCA 1.0%";
        cadence = "Dab a pinpoint amount directly onto active blemishes or congested T-zone areas at night.";
        contraindication = "Lipophilic beta hydroxy acid clears follicular blockages and reduces active swelling without drying.";
    }

    return { rxId, compounds, cadence, contraindication };
}

// Format active ingredients as soothing clinical chips
function formatActivesBadges(compounds) {
    if (!compounds) return "";
    const items = compounds.split("•").map((c) => c.trim()).filter(Boolean);
    return items.map((item) => `<span class="active-badge">${item}</span>`).join(" ");
}

// Clinical Science Metadata Matrix for 3D Action Cards (Requirement 4)
function getClinicalScienceData(stepText, timeOfDay) {
    const lower = (stepText || "").toLowerCase();

    if (lower.includes("cleanse") || lower.includes("wash") || lower.includes("cleanser")) {
        return {
            molecularBreakdown: "Coco-Betaine, Glycerin & Decyl Glucoside",
            skinLayer: "Stratum Corneum Surface",
            optimalTiming: "60s gentle contact time, lukewarm rinse",
            bioMechanism: "Solubilizes environmental PM2.5 particulates and oxidized surface sebum without stripping the intercorneocyte lipid matrix."
        };
    }
    if (lower.includes("pre-cleanse") || lower.includes("oil") || lower.includes("balm")) {
        return {
            molecularBreakdown: "Simmondsia Chinensis (Jojoba) & Plant Squalane",
            skinLayer: "Superficial Lipid Film",
            optimalTiming: "60s dry massage, emulsify with water",
            bioMechanism: "Mimics natural human sebum to dissolve water-resistant UV filters and stubborn lipophilic impurities."
        };
    }
    if (lower.includes("spf") || lower.includes("sunscreen") || lower.includes("shield")) {
        return {
            molecularBreakdown: "Micronized Zinc Oxide & Photostable UV Filters",
            skinLayer: "Epidermal Protective Surface",
            optimalTiming: "2 finger-lengths, apply 15m prior to exposure",
            bioMechanism: "Forms a uniform physical lattice that reflects UVA (320-400nm) and blocks UVB photons, preventing photo-aging and DNA strand breaks."
        };
    }
    if (lower.includes("niacinamide")) {
        return {
            molecularBreakdown: "5% Niacinamide (Vitamin B3) + Zinc PCA",
            skinLayer: "Viable Epidermis & Dermal Papillae",
            optimalTiming: "3-4 drops, pat for 30s before moisturizer",
            bioMechanism: "Downregulates sebaceous gland lipogenesis, upregulates de novo ceramide biosynthesis, and calms inflammatory cytokines."
        };
    }
    if (lower.includes("retinol") || lower.includes("retinal") || lower.includes("retinoid")) {
        return {
            molecularBreakdown: "Micro-encapsulated Retinaldehyde (0.05%)",
            skinLayer: "Basal Stratum Germinativum & Dermis",
            optimalTiming: "Night use only; pea-sized on dry skin",
            bioMechanism: "Direct precursor to retinoic acid that stimulates gene transcription for type I collagen and accelerates epidermal turnover."
        };
    }
    if (lower.includes("vitamin c") || lower.includes("ascorbic")) {
        return {
            molecularBreakdown: "15% L-Ascorbic Acid + Ferulic Acid (pH 3.0)",
            skinLayer: "Viable Epidermis & Extracellular Matrix",
            optimalTiming: "Morning application; wait 60s to absorb",
            bioMechanism: "Scavenges reactive oxygen species (ROS), neutralizes pollution free-radicals, and competitively suppresses tyrosinase."
        };
    }
    if (lower.includes("hyaluronic")) {
        return {
            molecularBreakdown: "Multi-Weight Hyaluronate (5kDa - 1,800kDa)",
            skinLayer: "Stratum Corneum & Stratum Spinosum",
            optimalTiming: "Press into damp skin; lock with cream in 45s",
            bioMechanism: "Binds up to 1,000x its molecular weight in water to dramatically reduce Transepidermal Water Loss (TEWL)."
        };
    }
    if (lower.includes("azelaic")) {
        return {
            molecularBreakdown: "10% Pure Azelaic Acid + Centella Asiatica",
            skinLayer: "Follicular Infundibulum & Epidermis",
            optimalTiming: "Dab thin layer, wait 60s before hydration",
            bioMechanism: "Selective antimicrobial action against C. acnes and normalization of follicular keratinization to diminish erythema."
        };
    }
    if (lower.includes("salicylic") || lower.includes("bha") || lower.includes("aha") || lower.includes("glycolic")) {
        return {
            molecularBreakdown: "2% Salicylic Acid (BHA) & Glycolic Acid (AHA)",
            skinLayer: "Sebaceous Ducts & Corneocyte Desmosomes",
            optimalTiming: "Night use 2-3x/week; 5 min dwell time",
            bioMechanism: "Lipophilic penetration dissolves follicular sebum plugs and enzymatically cleaves corneodesmosomes for cellular clarity."
        };
    }
    if (lower.includes("ceramide") || lower.includes("moistur") || lower.includes("cream") || lower.includes("lotion") || lower.includes("emulsion") || lower.includes("barrier") || lower.includes("complex")) {
        return {
            molecularBreakdown: "Ceramides NP/AP/EOP + Phytosphingosine + Cholesterol",
            skinLayer: "Intercellular Lipid Bilayer",
            optimalTiming: "Nickel-sized amount; smooth across face and neck",
            bioMechanism: "Restores the physiological 3:1:1 lipid barrier ratio, reinforcing the cellular mortar against transepidermal moisture leakage."
        };
    }

    return {
        molecularBreakdown: "Bio-Compatible Peptides & Squalane Matrix",
        skinLayer: "Epidermis & Stratum Corneum",
        optimalTiming: timeOfDay === "am" ? "Morning protocol, smooth evenly" : "Evening restorative protocol",
        bioMechanism: "Bolsters cell membrane resilience and reinforces cellular repair against environmental oxidative stress."
    };
}
window.getClinicalScienceData = getClinicalScienceData;

// Toggle 3D Flip Card for Routine Steps
function toggleStepCardFlip(cardId, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const card = document.getElementById(`card-${cardId}`);
    if (card) {
        card.classList.toggle("is-flipped");
    }
}
window.toggleStepCardFlip = toggleStepCardFlip;

const BOUND_PRODUCTS_KEY = "skincare_bound_products";
const ROUTINE_HISTORY_KEY = "skincare_routine_history";
let lastGeneratedSafetyProfile = null;

function escapeHtmlSafe(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getBoundProducts() {
    try {
        return JSON.parse(localStorage.getItem(BOUND_PRODUCTS_KEY) || "{}");
    } catch (e) {
        return {};
    }
}

function saveBoundProducts(map) {
    localStorage.setItem(BOUND_PRODUCTS_KEY, JSON.stringify(map || {}));
}

function getVanityExpiryLabel(item) {
    if (!item || !item.dateOpened) return "Unknown";
    const openedDate = new Date(item.dateOpened);
    if (isNaN(openedDate.getTime())) return "Unknown";
    const expiryDate = new Date(openedDate);
    expiryDate.setMonth(expiryDate.getMonth() + parseInt(item.paoMonths || item.pao || 6, 10));
    return expiryDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatBrandProductLabel(name) {
    const clean = String(name || "").trim();
    if (!clean) return "Saved Product";
    if (clean.includes(" - ")) return clean;
    const knownBrands = [
        "La Roche-Posay",
        "The Ordinary",
        "SkinCeuticals",
        "Paula's Choice",
        "CeraVe",
        "EltaMD",
        "Neutrogena",
        "Cetaphil",
        "Vanicream",
        "Bioderma",
        "Avene"
    ];
    for (const brand of knownBrands) {
        if (clean.toLowerCase().startsWith(brand.toLowerCase() + " ")) {
            const productPart = clean.slice(brand.length).trim();
            return `${brand} - ${productPart}`;
        }
    }
    return clean;
}

function bindVanityProduct(stepKey, productId) {
    const bound = getBoundProducts();
    if (productId) {
        bound[stepKey] = productId;
    } else {
        delete bound[stepKey];
    }
    saveBoundProducts(bound);

    const badgeContainer = document.getElementById(`bound-badge-container-${stepKey}`);
    if (badgeContainer) {
        if (productId) {
            const items = (typeof getVanityItems === "function") ? getVanityItems() : [];
            const item = items.find(i => String(i.id) === String(productId));
            if (item) {
                badgeContainer.innerHTML = `<div class="bound-product-badge" id="bound-badge-${stepKey}">✅ Using: ${escapeHtmlSafe(formatBrandProductLabel(item.name))} • Exp: ${escapeHtmlSafe(getVanityExpiryLabel(item))}</div>`;
                if (typeof updateOverviewTelemetry === "function") updateOverviewTelemetry();
                showToast(`Bound "${item.name}" to step.`, "success");
                return;
            }
        }
        badgeContainer.innerHTML = "";
        if (typeof updateOverviewTelemetry === "function") updateOverviewTelemetry();
        showToast("Step reverted to generic active.", "info");
    }
}
window.bindVanityProduct = bindVanityProduct;

// Build interactive 3D Flip Action Card with plain English product name, key ingredient badge, tip, and pharmacology back face
function createClinicalStepCard(stepText, index, timeOfDay) {
    const stepNumber = index + 1;
    const cleanTitle = (stepText || "").replace(/^(step\s*\d+[\s:.-]*)/i, "").trim();
    const lower = cleanTitle.toLowerCase();
    const cardId = `${timeOfDay}-${index}`;

    // Determine one single key ingredient badge
    let keyIngredient = "Glycerin";
    if (lower.includes("niacinamide")) keyIngredient = "Niacinamide";
    else if (lower.includes("spf") || lower.includes("sunscreen") || lower.includes("shield")) keyIngredient = "Zinc Oxide SPF 50";
    else if (lower.includes("centella") || lower.includes("cica")) keyIngredient = "Centella Asiatica";
    else if (lower.includes("ceramide")) keyIngredient = "Ceramides";
    else if (lower.includes("hyaluronic")) keyIngredient = "Hyaluronic Acid";
    else if (lower.includes("azelaic")) keyIngredient = "Azelaic Acid";
    else if (lower.includes("salicylic") || lower.includes("bha")) keyIngredient = "Salicylic Acid";
    else if (lower.includes("retinol") || lower.includes("retinal") || lower.includes("retinoid")) keyIngredient = "Retinal";
    else if (lower.includes("squalane")) keyIngredient = "Plant Squalane";
    else if (lower.includes("jojoba")) keyIngredient = "Jojoba Oil";
    else if (lower.includes("vitamin c") || lower.includes("ascorbic")) keyIngredient = "Vitamin C";
    else if (lower.includes("panthenol")) keyIngredient = "Panthenol (B5)";
    else if (lower.includes("tea tree")) keyIngredient = "Tea Tree";
    else if (lower.includes("cleanse") || lower.includes("wash")) keyIngredient = "Gentle Surfactants";
    else if (lower.includes("lipid") || lower.includes("barrier")) keyIngredient = "Barrier Lipids";

    // 1-sentence plain English tip on how to use it
    let tip = timeOfDay === "am"
        ? "Apply evenly to damp skin each morning and press in gently."
        : "Smooth over clean skin nightly to nourish and repair your barrier.";

    if (lower.includes("cleanse") || lower.includes("wash")) {
        tip = timeOfDay === "am"
            ? "Massage 1 pump onto damp skin for 60 seconds with lukewarm water, then rinse."
            : "Massage onto damp skin for 60 seconds to clear impurities without stripping.";
    } else if (lower.includes("pre-cleanse") || lower.includes("oil") || lower.includes("balm")) {
        tip = "Warm in dry hands and massage over dry skin to dissolve impurities, then rinse.";
    } else if (lower.includes("spf") || lower.includes("sunscreen") || lower.includes("shield")) {
        tip = "Apply 2 finger-lengths evenly across face, neck, and ears as your final morning step.";
    } else if (lower.includes("serum") || lower.includes("azelaic") || lower.includes("niacinamide") || lower.includes("zinc") || lower.includes("vitamin c")) {
        tip = "Dispense 3-4 drops onto clean fingertips and press into skin before moisturizing.";
    } else if (lower.includes("retinol") || lower.includes("retinoid") || lower.includes("retinal")) {
        tip = "Use 2-3 nights per week on dry skin after moisturizer to build tolerance.";
    } else if (lower.includes("spot") || lower.includes("blemish")) {
        tip = "Dab a small pinpoint amount directly onto active blemishes at night.";
    } else if (lower.includes("moistur") || lower.includes("cream") || lower.includes("lotion") || lower.includes("emulsion") || lower.includes("complex")) {
        tip = "Smooth a pea-sized amount over face and neck to lock in long-lasting hydration.";
    }

    const science = getClinicalScienceData(stepText, timeOfDay);
    const vanityItems = (typeof getVanityItems === "function") ? getVanityItems() : [];
    const boundProducts = getBoundProducts();
    const boundId = boundProducts[cardId] || "";
    const boundItem = boundId ? vanityItems.find(v => String(v.id) === String(boundId)) : null;

    // Prioritize matching category items in dropdown
    const inferStepCategory = () => {
        if (lower.includes("cleanse") || lower.includes("wash") || lower.includes("pre-cleanse")) return "Cleanser";
        if (lower.includes("spf") || lower.includes("sunscreen") || lower.includes("shield")) return "SPF";
        if (lower.includes("serum") || lower.includes("niacinamide") || lower.includes("azelaic") || lower.includes("vitamin c")) return "Serum";
        if (lower.includes("moistur") || lower.includes("cream") || lower.includes("lotion") || lower.includes("emulsion") || lower.includes("complex")) return "Moisturizer";
        return "";
    };
    const inferredCat = inferStepCategory();
    const sortedVanity = [...vanityItems].sort((a, b) => {
        const aMatch = inferredCat && a.category === inferredCat ? 0 : 1;
        const bMatch = inferredCat && b.category === inferredCat ? 0 : 1;
        return aMatch - bMatch;
    });

    const vanityOptionsHtml = sortedVanity.map(item => {
        const isSelected = String(item.id) === String(boundId) ? "selected" : "";
        return `<option value="${escapeHtmlSafe(item.id)}" ${isSelected}>${escapeHtmlSafe(item.category)}: ${escapeHtmlSafe(item.name)}</option>`;
    }).join("");

    const boundBadgeHtml = boundItem
        ? `<div class="bound-product-badge" id="bound-badge-${cardId}">✅ Using: ${escapeHtmlSafe(formatBrandProductLabel(boundItem.name))} • Exp: ${escapeHtmlSafe(getVanityExpiryLabel(boundItem))}</div>`
        : "";

    return `
        <li class="routine-step-item tactile-flip-card" id="card-${cardId}">
            <div class="flip-card-inner">
                <!-- Front Face: Product Overview -->
                <div class="flip-card-face flip-card-front">
                    <div>
                        <div class="step-card-header">
                            <span class="step-num-pill">Step ${stepNumber}</span>
                            <span class="key-ingredient-tag">${keyIngredient}</span>
                        </div>
                        <div class="step-info">
                            <h4 class="step-product-title">${cleanTitle}</h4>
                            <p class="step-usage-tip">${tip}</p>
                            <div class="vanity-bind-wrap" onclick="event.stopPropagation()">
                                <select class="vanity-bind-select" data-step-key="${cardId}" aria-label="Bind owned vanity product for step ${stepNumber}" onchange="bindVanityProduct('${cardId}', this.value)">
                                    <option value="">🔗 Bind Owned Product — None (Use Generic Active)</option>
                                    ${vanityOptionsHtml}
                                </select>
                                <div id="bound-badge-container-${cardId}">${boundBadgeHtml}</div>
                            </div>
                        </div>
                    </div>
                    <div class="step-action-bar">
                        <button type="button" class="flip-card-toggle-btn" onclick="toggleStepCardFlip('${cardId}', event)" title="View Molecular Breakdown & Clinical Science">
                            <span>🧪</span>
                            <span>Flip for Science</span>
                            <span class="flip-btn-arrow">↻</span>
                        </button>
                    </div>
                </div>

                <!-- Back Face: Molecular Pharmacology & Layer Target -->
                <div class="flip-card-face flip-card-back">
                    <div class="science-header">
                        <span class="science-pill">🔬 Molecular Pharmacology</span>
                        <button type="button" class="flip-close-btn" onclick="toggleStepCardFlip('${cardId}', event)" aria-label="Return to product step">
                            ✕
                        </button>
                    </div>
                    <div class="science-body">
                        <div class="science-metric">
                            <span class="science-metric-label">Molecular Actives</span>
                            <span class="science-metric-value">${science.molecularBreakdown}</span>
                        </div>
                        <div class="science-metric">
                            <span class="science-metric-label">Target Skin Layer</span>
                            <span class="science-metric-value layer-target-badge">🎯 ${science.skinLayer}</span>
                        </div>
                        <div class="science-metric">
                            <span class="science-metric-label">Application Protocol</span>
                            <span class="science-metric-value">⏱️ ${science.optimalTiming}</span>
                        </div>
                        <p class="science-mechanism-desc">${science.bioMechanism}</p>
                    </div>
                    <div class="science-footer">
                        <button type="button" class="flip-return-btn" onclick="toggleStepCardFlip('${cardId}', event)">
                            ‹ Return to Step
                        </button>
                    </div>
                </div>
            </div>
        </li>
    `;
}

function renderSafetyBadge(safetyProfile) {
    const routineOutput = document.getElementById("routineOutput");
    if (!routineOutput) return;

    let isPregSafe = false;
    let allergies = [];

    if (safetyProfile && typeof safetyProfile === "object") {
        isPregSafe = !!safetyProfile.pregnancySafe;
        allergies = Array.isArray(safetyProfile.allergies) ? safetyProfile.allergies : [];
    } else {
        isPregSafe = !!document.getElementById("pregnancySafeToggle")?.checked;
        allergies = Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);
    }

    const isSafetyActive = isPregSafe || (allergies && allergies.length > 0);
    let badgeEl = document.getElementById("safetyRegimenBadge");

    if (isSafetyActive) {
        if (!badgeEl) {
            badgeEl = document.createElement("div");
            badgeEl.id = "safetyRegimenBadge";
            badgeEl.className = "safety-filtered-badge";
            routineOutput.prepend(badgeEl);
        }
        badgeEl.innerHTML = `<span>🛡️ Safety-Filtered Regimen</span>`;
        badgeEl.style.display = "inline-flex";
    } else if (badgeEl) {
        badgeEl.remove();
    }
}

function getRoutineHistory() {
    try {
        const parsed = JSON.parse(localStorage.getItem(ROUTINE_HISTORY_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function saveRoutineHistory(history) {
    const capped = Array.isArray(history) ? history.slice(0, 8) : [];
    localStorage.setItem(ROUTINE_HISTORY_KEY, JSON.stringify(capped));
    return capped;
}

function renderRoutineHistoryPanel() {
    const listEl = document.getElementById("routineHistoryList");
    const countEl = document.getElementById("routineHistoryCount");
    if (!listEl) return;

    const history = getRoutineHistory();
    if (countEl) {
        countEl.textContent = `${history.length} Saved`;
    }

    if (history.length === 0) {
        listEl.innerHTML = `
            <div class="snapshot-empty-state">
                <span>📅 No saved routine snapshots yet. Complete a consultation to archive your protocol.</span>
            </div>
        `;
        return;
    }

    listEl.innerHTML = history.map((snap) => {
        const skinLabel = String(snap.skinType || "combination").replace(/\b\w/g, c => c.toUpperCase());
        const concernLabel = String(snap.concerns || "barrier repair").replace(/\b\w/g, c => c.toUpperCase());
        const safetyBadge = snap.safetyFiltered
            ? `<span class="snapshot-badge snapshot-safety-badge">🛡️ Safety-Filtered</span>`
            : "";

        return `
            <div class="snapshot-card" data-snapshot-id="${escapeHtmlSafe(snap.id)}">
                <div class="snapshot-meta">
                    <div class="snapshot-top-row">
                        <span class="snapshot-date">📅 ${escapeHtmlSafe(snap.date)}</span>
                        <span class="snapshot-badge snapshot-skin-badge">${escapeHtmlSafe(skinLabel)}</span>
                        ${safetyBadge}
                    </div>
                    <span class="snapshot-concern">Focus: ${escapeHtmlSafe(concernLabel)} • ${(snap.routine?.am || []).length} AM / ${(snap.routine?.pm || []).length} PM Steps</span>
                </div>
                <button type="button" class="action-btn restore-snapshot-btn" onclick="restoreRoutineSnapshot('${escapeHtmlSafe(snap.id)}')">
                    Restore Snapshot
                </button>
            </div>
        `;
    }).join("");
}
window.renderRoutineHistoryPanel = renderRoutineHistoryPanel;

function restoreRoutineSnapshot(snapshotId) {
    const history = getRoutineHistory();
    const snap = history.find(item => String(item.id) === String(snapshotId));
    if (!snap || !snap.routine) {
        showToast("Snapshot could not be found.", "error");
        return;
    }

    const safetyObj = snap.safetyFiltered ? { pregnancySafe: true, allergies: [] } : { pregnancySafe: false, allergies: [] };
    renderRoutineResults(snap.routine, safetyObj, false, false);

    // Sync directly into #routineTracker
    const regimenData = {
        am: snap.routine.am || [],
        pm: snap.routine.pm || [],
        title: `Restored Snapshot (${snap.date})`,
        adoptedAt: new Date().toISOString()
    };
    localStorage.setItem(ADOPTED_REGIMEN_KEY, JSON.stringify(regimenData));
    if (typeof renderAdoptedTrackerUI === "function") {
        renderAdoptedTrackerUI();
    }
    if (typeof updateHeroTelemetryStatus === "function") {
        updateHeroTelemetryStatus();
    }
    showToast(`Restored routine snapshot from ${snap.date} to active regimen & daily tracker!`, "success");
}
window.restoreRoutineSnapshot = restoreRoutineSnapshot;

function renderRoutineResults(routine, safetyProfile, shouldSwitchView = true, saveSnapshot = true) {
    lastGeneratedRoutine = routine;
    if (safetyProfile !== undefined) {
        lastGeneratedSafetyProfile = safetyProfile;
    }

    const amList = document.getElementById("amStepsList");
    const pmList = document.getElementById("pmStepsList");
    
    const updateRoutineDOM = () => {
        if (amList) {
            amList.innerHTML = (routine.am || []).map((step, idx) => createClinicalStepCard(step, idx, "am")).join("");
        }
        if (pmList) {
            pmList.innerHTML = (routine.pm || []).map((step, idx) => createClinicalStepCard(step, idx, "pm")).join("");
        }
        
        renderSafetyBadge(safetyProfile);
        if (typeof renderClinicalAuditAccordion === "function") {
            renderClinicalAuditAccordion(routine, safetyProfile);
        }

        if (typeof renderClimateAlerts === "function") {
            renderClimateAlerts();
        }
        if (typeof updateConsultationProgress === "function") {
            updateConsultationProgress(3);
        }
    };

    if (typeof document.startViewTransition === "function") {
        const vt = document.startViewTransition(() => {
            updateRoutineDOM();
        });
        if (vt && vt.ready) vt.ready.catch(() => {});
        if (vt && vt.finished) vt.finished.catch(() => {});
    } else {
        updateRoutineDOM();
    }

    if (saveSnapshot && routine && (Array.isArray(routine.am) || Array.isArray(routine.pm))) {
        const skinType = document.getElementById("skinType")?.value || "combination";
        const concerns = document.getElementById("primaryConcern")?.value || "barrier repair";
        const resolvedSafety = safetyProfile || {
            pregnancySafe: !!document.getElementById("pregnancySafeToggle")?.checked,
            allergies: Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean)
        };
        const safetyFiltered = Boolean(resolvedSafety?.pregnancySafe || (resolvedSafety?.allergies && resolvedSafety.allergies.length > 0));

        const snapshot = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            skinType,
            concerns,
            safetyFiltered,
            routine: {
                am: [...(routine.am || [])],
                pm: [...(routine.pm || [])]
            }
        };
        const existing = getRoutineHistory();
        existing.unshift(snapshot);
        saveRoutineHistory(existing);
        renderRoutineHistoryPanel();
        if (typeof triggerCloudSync === "function") triggerCloudSync();
    } else {
        renderRoutineHistoryPanel();
    }

    if (typeof updateHeroTelemetryStatus === "function") {
        updateHeroTelemetryStatus();
    }
    if (typeof updateOverviewTelemetry === "function") {
        updateOverviewTelemetry();
    }

    if (shouldSwitchView && typeof switchAppView === "function") {
        switchAppView('regimen');
    }
    
    const ctx = document.getElementById("skinMetricsChart")?.getContext("2d");
    if (!ctx || typeof Chart === "undefined") return;
    try {
        if (skinChartInstance) skinChartInstance.destroy();
        skinChartInstance = new Chart(ctx, {
            type: "line",
            data: {
                labels: ["Day 1", "Day 7", "Day 14", "Day 21", "Day 30"],
                datasets: [
                    { label: "Hydration %", data: [35, 48, 62, 75, 84], borderColor: "#10b981", fill: true, tension: 0.35 },
                    { label: "Sensitivity", data: [80, 65, 45, 30, 20], borderColor: "#f59e0b", borderDash: [5, 5], tension: 0.35 }
                ]
            }, options: { responsive: true, plugins: { legend: { position: "bottom" } } }
        });
    } catch (e) {
        console.warn("Chart initialization skipped:", e.message);
    }
}
window.renderRoutineResults = renderRoutineResults;

function adoptCurrentRegimen() {
    if (!lastGeneratedRoutine || (!lastGeneratedRoutine.am && !lastGeneratedRoutine.pm)) {
        showToast("Please generate or scan a routine first.", "error");
        return;
    }

    const regimenData = {
        am: lastGeneratedRoutine.am || [],
        pm: lastGeneratedRoutine.pm || [],
        title: document.getElementById("routineTitle")?.textContent || "Prescribed Regimen",
        adoptedAt: new Date().toISOString()
    };

    localStorage.setItem(ADOPTED_REGIMEN_KEY, JSON.stringify(regimenData));
    renderAdoptedTrackerUI();
    if (typeof updateHeroTelemetryStatus === "function") updateHeroTelemetryStatus();
    showToast("Clinical regimen adopted! Your daily checklist has been updated.", "success");

    const tracker = document.getElementById("routineTracker");
    if (tracker) {
        tracker.scrollIntoView({ behavior: "smooth" });
    }
}
window.adoptCurrentRegimen = adoptCurrentRegimen;

// ==========================================================================
// FEATURE 1: LIVE UV INDEX & CLIMATE-ADAPTIVE ROUTINE
// ==========================================================================
const CLIMATE_CACHE_KEY = "skincare_climate_cache";
let currentClimateData = null;

function getCachedClimate() {
    try {
        const raw = localStorage.getItem(CLIMATE_CACHE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        // Valid for 30 minutes
        if (Date.now() - parsed.timestamp < 30 * 60 * 1000) {
            return parsed;
        }
    } catch (e) {}
    return null;
}

// Rolling number animation helper (Requirement 3)
function animateNumberRollUp(element, start, end, duration = 800, decimals = 1) {
    if (!element) return;
    const startTime = performance.now();
    const startVal = Number(start) || 0;
    const endVal = Number(end) || 0;

    function step(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = startVal + (endVal - startVal) * ease;
        element.textContent = current.toFixed(decimals);
        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            element.textContent = endVal.toFixed(decimals);
        }
    }
    requestAnimationFrame(step);
}
window.animateNumberRollUp = animateNumberRollUp;

// Circular UV Gauge Outer Stroke & Telemetry Animation (Requirement 3)
function updateUVGauge(uvValue) {
    const circle = document.getElementById("uvGaugeCircle");
    const uvValEl = document.getElementById("climateUVValue");
    const numUV = typeof uvValue === "number" ? uvValue : parseFloat(uvValue) || 0;

    if (uvValEl) {
        const prevText = uvValEl.textContent.trim();
        const prev = prevText === "--" ? 0 : parseFloat(prevText) || 0;
        animateNumberRollUp(uvValEl, prev, numUV, 750, 1);
    }

    if (circle) {
        // Circumference for r=18 is 2 * Math.PI * 18 ~ 113.1
        const circumference = 113.1;
        const maxUV = 11;
        const ratio = Math.min(Math.max(numUV / maxUV, 0), 1);
        const offset = circumference * (1 - ratio);
        circle.style.strokeDasharray = `${circumference}`;
        circle.style.strokeDashoffset = `${offset}`;

        if (numUV < 3) {
            circle.style.stroke = "#10b981"; // Low / Emerald
        } else if (numUV < 6) {
            circle.style.stroke = "#f59e0b"; // Moderate / Amber
        } else {
            circle.style.stroke = "#ef4444"; // High / Red
        }
    }
}
window.updateUVGauge = updateUVGauge;

function applyClimateUI(data) {
    currentClimateData = data;
    const tempEl = document.getElementById("climateTemp");
    const humidityEl = document.getElementById("climateHumidity");
    const uvDotEl = document.getElementById("climateUVDot");

    if (tempEl) tempEl.textContent = `${data.temp}°C`;
    if (humidityEl) humidityEl.textContent = `💧 ${data.humidity}%`;

    // Animate circular gauge and smooth number counter roll up
    updateUVGauge(data.uv);

    const uv = Number(data.uv) || 0;
    const climateSkel = document.getElementById("climateSkeleton");
    if (climateSkel) climateSkel.classList.add("hidden");

    if (uvDotEl) {
        uvDotEl.className = "uv-status-dot";
        if (uv < 3) {
            uvDotEl.classList.add("dot-low");
            uvDotEl.textContent = "Low";
        } else if (uv < 6) {
            uvDotEl.classList.add("dot-moderate");
            uvDotEl.textContent = "Moderate";
        } else {
            uvDotEl.classList.add("dot-high");
            uvDotEl.textContent = "High";
        }
    }

    renderClimateAlerts(data);
    if (typeof updateHeroTelemetryStatus === "function") {
        updateHeroTelemetryStatus();
    }
    if (typeof updateOverviewTelemetry === "function") {
        updateOverviewTelemetry();
    }
}

function renderClimateAlerts(climate = currentClimateData) {
    const alertsContainer = document.getElementById("climateAlerts");
    if (!alertsContainer) return;
    if (!climate) {
        alertsContainer.innerHTML = "";
        return;
    }

    const { uv, humidity } = climate;
    const chips = [];

    // Prompt rule: If uv_index >= 6: Add a warning chip: "High UV Index ({uv}) — Reapply broad-spectrum SPF 50 every 2 hours."
    if (uv >= 6) {
        chips.push(`
            <div class="climate-alert-chip alert-high-uv">
                <span class="chip-alert-icon">☀️</span>
                <span class="chip-alert-text"><strong>High UV Index (${uv})</strong> — Reapply broad-spectrum SPF 50 every 2 hours.</span>
            </div>
        `);
    }

    // Prompt rule: If relative_humidity_2m < 40: Add a chip: "Low Air Moisture ({humidity}%) — Add a ceramide or hyaluronic layer."
    if (humidity < 40) {
        chips.push(`
            <div class="climate-alert-chip alert-low-humidity">
                <span class="chip-alert-icon">💧</span>
                <span class="chip-alert-text"><strong>Low Air Moisture (${humidity}%)</strong> — Add a ceramide or hyaluronic layer.</span>
            </div>
        `);
    }

    // Default balanced climate state
    if (chips.length === 0) {
        chips.push(`
            <div class="climate-alert-chip alert-optimal">
                <span class="chip-alert-icon">🌿</span>
                <span class="chip-alert-text"><strong>Optimal Climate</strong> (${humidity}% humidity, UV ${uv}) — Standard hydration &amp; SPF 50 daily routine sufficient.</span>
            </div>
        `);
    }

    alertsContainer.innerHTML = chips.join("");
}
window.renderClimateAlerts = renderClimateAlerts;

async function fetchOpenMeteoWeather(lat, lon, label = "Local", forceNotification = false) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,uv_index`;
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather API status " + res.status);
        const data = await res.json();
        const cur = data.current || {};
        const temp = Math.round(cur.temperature_2m !== undefined ? cur.temperature_2m : 22);
        const humidity = Math.round(cur.relative_humidity_2m !== undefined ? cur.relative_humidity_2m : 45);
        const uv = cur.uv_index !== undefined ? Number(cur.uv_index.toFixed(1)) : 2.4;

        const payload = {
            temp,
            humidity,
            uv,
            lat,
            lon,
            label,
            timestamp: Date.now()
        };
        localStorage.setItem(CLIMATE_CACHE_KEY, JSON.stringify(payload));
        applyClimateUI(payload);

        if (forceNotification) {
            showToast(`Climate synced (${label}): ${temp}°C, ${humidity}% humidity, UV ${uv}`, "success");
        }
    } catch (err) {
        console.warn("Open-Meteo fetch failed:", err.message);
        // Fallback default coordinates (Lat: 40.71, Lon: -74.00)
        const fallback = {
            temp: 22,
            humidity: 38,
            uv: 6.2,
            label: "Default (NYC)",
            timestamp: Date.now()
        };
        applyClimateUI(fallback);
        if (forceNotification) {
            showToast("Using default climate coordinates (NYC fallback)", "info");
        }
    }
}

function detectClimate(forceRefresh = false) {
    if (!forceRefresh) {
        const cached = getCachedClimate();
        if (cached) {
            applyClimateUI(cached);
            return;
        }
        // Immediate default fallback (Lat: 40.71, Lon: -74.00) so the widget is immediately populated
        applyClimateUI({
            temp: 22,
            humidity: 45,
            uv: 6.2,
            label: "Default (NYC)",
            timestamp: Date.now()
        });
    }

    const detectBtn = document.getElementById("detectClimateBtn");
    if (detectBtn) detectBtn.textContent = "📍 Locating...";

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = Number(pos.coords.latitude.toFixed(2));
                const lon = Number(pos.coords.longitude.toFixed(2));
                fetchOpenMeteoWeather(lat, lon, "Detected GPS", forceRefresh).finally(() => {
                    if (detectBtn) detectBtn.textContent = "📍 Detect Local Climate";
                });
            },
            (err) => {
                console.warn("Geolocation fallback coordinates used:", err.message);
                // Fallback coordinates Lat: 40.71, Lon: -74.00
                fetchOpenMeteoWeather(40.71, -74.00, "New York (Default)", forceRefresh).finally(() => {
                    if (detectBtn) detectBtn.textContent = "📍 Detect Local Climate";
                });
            },
            { timeout: 7000 }
        );
    } else {
        fetchOpenMeteoWeather(40.71, -74.00, "New York (Default)", forceRefresh).finally(() => {
            if (detectBtn) detectBtn.textContent = "📍 Detect Local Climate";
        });
    }
}
window.detectClimate = detectClimate;

function initClimateWidget() {
    detectClimate(false);
}

// ==========================================================================
// FEATURE 2: ACTIVE INGREDIENT CONFLICT & INTERACTION CHECKER
// ==========================================================================
const CONFLICT_ACTIVES = [
    { id: "retinol", name: "Retinol / Retinoids", short: "Retinol" },
    { id: "vitamin_c", name: "Vitamin C (L-Ascorbic)", short: "Vit C" },
    { id: "aha_bha", name: "AHA / BHA (Acids)", short: "AHA / BHA" },
    { id: "benzoyl_peroxide", name: "Benzoyl Peroxide", short: "Benzoyl Peroxide" },
    { id: "niacinamide", name: "Niacinamide (Vit B3)", short: "Niacinamide" },
    { id: "copper_peptides", name: "Copper Peptides", short: "Copper Peptides" },
    { id: "hyaluronic_acid", name: "Hyaluronic Acid", short: "Hyaluronic Acid" },
    { id: "ceramides", name: "Ceramides", short: "Ceramides" },
    { id: "azelaic_acid", name: "Azelaic Acid", short: "Azelaic Acid" },
    { id: "spf", name: "Sunscreen (SPF 50)", short: "SPF 50" }
];

const COMPATIBILITY_DATABASE = {
    // ❌ Retinol + AHA/BHA
    "aha_bha|retinol": {
        level: "conflict",
        badge: "🔴 Direct Conflict",
        title: "High Irritation & Barrier Impairment Risk",
        summary: "Both AHA/BHA and Retinol stimulate aggressive cellular turnover and desquamation. Layering them concurrently compromises the stratum corneum, causing erythema, flaking, and contact dermatitis.",
        protocol: "Split into AM/PM or alternate days: Use AHA/BHA chemical exfoliation in the morning or 1-2 nights per week; reserve Retinol strictly for non-exfoliation evenings."
    },
    // ❌ Retinol + Benzoyl Peroxide
    "benzoyl_peroxide|retinol": {
        level: "conflict",
        badge: "🔴 Direct Conflict",
        title: "Active Retinoid Deactivation & Extreme Dryness",
        summary: "Benzoyl Peroxide is a potent oxidizing agent that chemically oxidizes and deactivates active retinoids (including pure retinol and tretinoin), neutralizing efficacy while triggering severe barrier dryness.",
        protocol: "Use Benzoyl Peroxide in the morning (or as a short-contact wash) and Retinol in the evening, or on alternating days."
    },
    // ❌ Vitamin C (L-Ascorbic) + Copper Peptides
    "copper_peptides|vitamin_c": {
        level: "conflict",
        badge: "🔴 Direct Conflict",
        title: "Oxidative Inactivation of Copper & Ascorbic Acid",
        summary: "L-Ascorbic Acid (pure Vitamin C) has a low pH and chelating profile that oxidizes copper ions in Copper Peptides, rendering both ingredients ineffective and creating pro-oxidant radicals.",
        protocol: "Apply Vitamin C in the morning under sunscreen for antioxidant defense; apply Copper Peptides in your evening routine for cellular remodeling."
    },
    // ✅ Niacinamide + Salicylic Acid (AHA/BHA)
    "aha_bha|niacinamide": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Optimal Pore Clearing & Sebum Regulation",
        summary: "Salicylic Acid (lipophilic BHA) penetrates deep into follicles to dissolve oxidized sebum, while Niacinamide (Vitamin B3) regulates lipid synthesis, calms inflammation, and strengthens the stratum corneum.",
        protocol: "Apply Salicylic Acid first to cleansed skin, allow to absorb for 60 seconds, then follow with Niacinamide serum."
    },
    // ✅ Hyaluronic Acid + Ceramides
    "ceramides|hyaluronic_acid": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Optimal Barrier Hydration Synergy",
        summary: "Hyaluronic Acid acts as a humectant reservoir by pulling moisture into the epidermis, while Ceramides act as the structural mortar to seal the intercellular lipid matrix and halt transepidermal water loss.",
        protocol: "Apply Hyaluronic Acid onto slightly damp skin, then immediately lock it in with a ceramide-rich barrier moisturizer."
    },
    // ✅ Niacinamide + Retinol
    "niacinamide|retinol": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Barrier Buffering & Retinoid Tolerance",
        summary: "Niacinamide upregulates natural ceramide synthesis and dampens the transient inflammatory cascade caused by retinoids, significantly decreasing retinoid flaking and dermatitis.",
        protocol: "Layer Niacinamide before or alongside Retinol to buffer potential peeling and erythema."
    },
    // ✅ Vitamin C + SPF
    "spf|vitamin_c": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Multi-Tiered Photoprotection Synergy",
        summary: "Vitamin C neutralizes reactive oxygen species (ROS) triggered by infrared and UVA rays that bypass sunscreen filters, providing robust defense against photoaging.",
        protocol: "Apply Vitamin C serum every morning directly under your broad-spectrum SPF 50 sunscreen."
    },
    // ✅ Azelaic Acid + Niacinamide
    "azelaic_acid|niacinamide": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Calming Erythema & Tone Normalization",
        summary: "Both actives reduce vascular inflammation and inhibit melanogenesis without causing desquamation, making this pair ideal for rosacea, redness, and post-acne dark marks.",
        protocol: "Can be applied together morning or evening; layer lighter water serums before treatment gels."
    },
    // 🟡 Retinol + Vitamin C
    "retinol|vitamin_c": {
        level: "caution",
        badge: "🟡 Caution (Alternate AM / PM)",
        title: "pH Mismatch & Potential Sensitization",
        summary: "Pure L-Ascorbic Acid requires an acidic pH (<3.5), whereas Retinol converts best at neutral pH (~5.5-6.0). Layering simultaneously can trigger tingling and cutaneous irritation.",
        protocol: "Gold standard clinical protocol: Vitamin C in the morning (under SPF); Retinol in the evening (before barrier cream)."
    },
    // 🟡 AHA/BHA + Benzoyl Peroxide
    "aha_bha|benzoyl_peroxide": {
        level: "caution",
        badge: "🟡 Caution (Alternate Days)",
        title: "Exfoliation Overload & Barrier Stripping",
        summary: "Combining keratolytic acids with antimicrobial oxidizing benzoyl peroxide can over-strip essential skin lipids, triggering reactive rebound oiliness and flaking.",
        protocol: "Use Benzoyl Peroxide spot treatment on active breakouts; save AHA/BHA chemical exfoliation for 1-2 alternate nights per week."
    },
    // ❌ AHA/BHA + Copper Peptides
    "aha_bha|copper_peptides": {
        level: "conflict",
        badge: "🔴 Direct Conflict",
        title: "Peptide Bond Hydrolysis in Acidic Environment",
        summary: "Direct chemical acids break the molecular peptide bonds in copper tripeptides, decomposing the active peptides into inactive fragments.",
        protocol: "Use chemical exfoliants on alternating nights from copper peptide treatments."
    },
    // ✅ Hyaluronic Acid + Retinol
    "hyaluronic_acid|retinol": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Hydration Cushioning Against Flaking",
        summary: "Hyaluronic Acid prevents the surface dehydration frequently experienced during early retinoid use, maintaining barrier elasticity.",
        protocol: "Apply Hyaluronic Acid onto damp skin, allow to dry completely, then apply Retinol followed by moisturizer."
    },
    // ✅ Ceramides + Retinol
    "ceramides|retinol": {
        level: "synergistic",
        badge: "🟢 Synergistic",
        title: "Essential Barrier Protection & Repair",
        summary: "Ceramides replenish depleted intercellular lipids, counteracting retinoid flaking and fortifying the moisture barrier.",
        protocol: "Apply Retinol, then generously seal with a ceramide cream (the 'retinol sandwich' method)."
    }
};

function checkIngredientCompatibility() {
    const activeA = document.getElementById("activeA")?.value || "retinol";
    const activeB = document.getElementById("activeB")?.value || "aha_bha";
    const resultCard = document.getElementById("compatibilityResult");
    if (!resultCard) return;

    const actAObj = CONFLICT_ACTIVES.find(x => x.id === activeA) || { name: activeA };
    const actBObj = CONFLICT_ACTIVES.find(x => x.id === activeB) || { name: activeB };

    let data;
    if (activeA === activeB) {
        data = {
            level: "caution",
            badge: "🟡 Caution (Duplicate Active)",
            title: "Redundant Layering & Increased Irritation",
            summary: `Layering two products containing high concentrations of ${actAObj.name} does not double efficacy; it significantly raises the threshold for irritation and stratum corneum disruption.`,
            protocol: "Choose one well-formulated product containing this active per routine."
        };
    } else {
        const key = [activeA, activeB].sort().join("|");
        data = COMPATIBILITY_DATABASE[key];
        if (!data) {
            data = {
                level: "synergistic",
                badge: "🟢 Compatible / Safe to Combine",
                title: "No Known Adverse Biochemical Contraindications",
                summary: `${actAObj.name} and ${actBObj.name} have compatible pH requirements and mechanisms. They can be safely layered or alternated without neutralizing efficacy.`,
                protocol: "Apply thinnest liquid/water-based formulas first, allowing 60 seconds of absorption before applying heavier emulsions."
            };
        }
    }

    const badgeClass = data.level === "conflict" ? "badge-conflict" : (data.level === "caution" ? "badge-caution" : "badge-synergistic");

    resultCard.classList.remove("hidden");
    resultCard.className = `compatibility-result-card active-card-${data.level}`;
    resultCard.innerHTML = `
        <div class="result-card-header">
            <span class="compat-status-badge ${badgeClass}">${data.badge}</span>
            <div class="compat-pair-names">${actAObj.name} &amp; ${actBObj.name}</div>
        </div>
        <h4 class="compat-result-title">${data.title}</h4>
        <div class="compat-section">
            <span class="compat-section-label">🔬 Clinical Interaction:</span>
            <p class="compat-section-p">${data.summary}</p>
        </div>
        <div class="compat-section protocol-section">
            <span class="compat-section-label">📋 Recommended Regimen Protocol:</span>
            <p class="compat-section-p"><strong>${data.protocol}</strong></p>
        </div>
    `;
}
window.checkIngredientCompatibility = checkIngredientCompatibility;

function swapConflictActives() {
    const selA = document.getElementById("activeA");
    const selB = document.getElementById("activeB");
    if (!selA || !selB) return;
    const temp = selA.value;
    selA.value = selB.value;
    selB.value = temp;
    updateConflictActiveChips();
    checkIngredientCompatibility();
}
window.swapConflictActives = swapConflictActives;

function quickCheckPair(a, b) {
    const selA = document.getElementById("activeA");
    const selB = document.getElementById("activeB");
    if (selA) selA.value = a;
    if (selB) selB.value = b;
    updateConflictActiveChips();
    checkIngredientCompatibility();
    const resultCard = document.getElementById("compatibilityResult");
    if (resultCard) resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
window.quickCheckPair = quickCheckPair;

function handleConflictActiveChange() {
    updateConflictActiveChips();
    checkIngredientCompatibility();
}
window.handleConflictActiveChange = handleConflictActiveChange;

function renderConflictChips() {
    const wrapA = document.getElementById("activeAChips");
    const wrapB = document.getElementById("activeBChips");
    if (!wrapA || !wrapB) return;

    wrapA.innerHTML = CONFLICT_ACTIVES.map(a => `
        <button type="button" class="conflict-chip-btn" data-target="activeA" data-id="${a.id}" onclick="selectConflictChip('activeA', '${a.id}')">
            ${a.short}
        </button>
    `).join("");

    wrapB.innerHTML = CONFLICT_ACTIVES.map(b => `
        <button type="button" class="conflict-chip-btn" data-target="activeB" data-id="${b.id}" onclick="selectConflictChip('activeB', '${b.id}')">
            ${b.short}
        </button>
    `).join("");

    updateConflictActiveChips();
}

function selectConflictChip(selectId, value) {
    const sel = document.getElementById(selectId);
    if (sel) {
        sel.value = value;
        updateConflictActiveChips();
        checkIngredientCompatibility();
    }
}
window.selectConflictChip = selectConflictChip;

function updateConflictActiveChips() {
    const valA = document.getElementById("activeA")?.value;
    const valB = document.getElementById("activeB")?.value;

    document.querySelectorAll('#activeAChips .conflict-chip-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-id') === valA);
    });
    document.querySelectorAll('#activeBChips .conflict-chip-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-id') === valB);
    });
}

function switchCheckerTab(tabName) {
    const conflictCard = document.getElementById("conflictChecker");
    const poreCard = document.getElementById("poreScannerCard");
    const btnConflict = document.getElementById("tabConflictBtn");
    const btnPore = document.getElementById("tabPoreBtn");

    if (tabName === "conflict") {
        if (conflictCard) conflictCard.classList.remove("hidden");
        if (poreCard) poreCard.classList.add("hidden");
        if (btnConflict) {
            btnConflict.classList.add("active");
            btnConflict.setAttribute("aria-selected", "true");
        }
        if (btnPore) {
            btnPore.classList.remove("active");
            btnPore.setAttribute("aria-selected", "false");
        }
    } else {
        if (conflictCard) conflictCard.classList.add("hidden");
        if (poreCard) poreCard.classList.remove("hidden");
        if (btnConflict) {
            btnConflict.classList.remove("active");
            btnConflict.setAttribute("aria-selected", "false");
        }
        if (btnPore) {
            btnPore.classList.add("active");
            btnPore.setAttribute("aria-selected", "true");
        }
    }
}
window.switchCheckerTab = switchCheckerTab;

function initConflictChecker() {
    renderConflictChips();
    checkIngredientCompatibility();
}

// ==========================================================================
// FEATURE 3: INTERACTIVE VISUAL SKIN JOURNEY (DAY 1 VS. DAY 30 SLIDER)
// ==========================================================================
const JOURNEY_PHOTOS_KEY = "skincare_progress_photos";

const DEFAULT_BASELINE_SVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
    <defs>
        <radialGradient id="baseTone" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stop-color="#f5e1d5" />
            <stop offset="60%" stop-color="#edd2c2" />
            <stop offset="100%" stop-color="#e2bfad" />
        </radialGradient>
        <radialGradient id="erythema1" cx="45%" cy="48%" r="35%">
            <stop offset="0%" stop-color="rgba(239, 68, 68, 0.42)" />
            <stop offset="60%" stop-color="rgba(239, 68, 68, 0.16)" />
            <stop offset="100%" stop-color="rgba(239, 68, 68, 0)" />
        </radialGradient>
        <radialGradient id="erythema2" cx="62%" cy="54%" r="30%">
            <stop offset="0%" stop-color="rgba(225, 29, 72, 0.38)" />
            <stop offset="70%" stop-color="rgba(225, 29, 72, 0.12)" />
            <stop offset="100%" stop-color="rgba(225, 29, 72, 0)" />
        </radialGradient>
    </defs>
    <rect width="800" height="600" fill="url(#baseTone)" />
    <rect width="800" height="600" fill="url(#erythema1)" />
    <rect width="800" height="600" fill="url(#erythema2)" />
    <circle cx="360" cy="270" r="14" fill="rgba(220, 38, 38, 0.55)" filter="blur(2px)" />
    <circle cx="358" cy="268" r="5" fill="#fca5a5" />
    <circle cx="440" cy="310" r="12" fill="rgba(220, 38, 38, 0.45)" filter="blur(2px)" />
    <circle cx="438" cy="308" r="4" fill="#fca5a5" />
    <circle cx="490" cy="250" r="10" fill="rgba(220, 38, 38, 0.4)" filter="blur(2px)" />
    <circle cx="310" cy="340" r="8" fill="rgba(220, 38, 38, 0.35)" />
    <path d="M 320 220 Q 340 225 360 218" stroke="rgba(180, 130, 110, 0.4)" stroke-width="2" fill="none" />
    <path d="M 430 380 Q 450 375 470 382" stroke="rgba(180, 130, 110, 0.4)" stroke-width="2" fill="none" />
    <path d="M 280 290 Q 300 295 320 288" stroke="rgba(180, 130, 110, 0.35)" stroke-width="2" fill="none" />
    <rect x="30" y="30" width="260" height="65" rx="10" fill="rgba(15, 23, 42, 0.78)" />
    <text x="48" y="58" fill="#f8fafc" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-weight="700" font-size="16">BASELINE (DAY 01)</text>
    <text x="48" y="78" fill="#fca5a5" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-weight="500" font-size="12">Active Erythema &amp; Micro-Blemishes</text>
</svg>
`);

const DEFAULT_CURRENT_SVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
    <defs>
        <radialGradient id="healthyTone" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stop-color="#faf2ec" />
            <stop offset="65%" stop-color="#f5e4d9" />
            <stop offset="100%" stop-color="#eed5c6" />
        </radialGradient>
        <radialGradient id="radiantGlow" cx="50%" cy="45%" r="45%">
            <stop offset="0%" stop-color="rgba(255, 255, 255, 0.55)" />
            <stop offset="50%" stop-color="rgba(13, 148, 136, 0.12)" />
            <stop offset="100%" stop-color="rgba(13, 148, 136, 0)" />
        </radialGradient>
    </defs>
    <rect width="800" height="600" fill="url(#healthyTone)" />
    <rect width="800" height="600" fill="url(#radiantGlow)" />
    <ellipse cx="400" cy="270" rx="140" ry="85" fill="rgba(255, 255, 255, 0.35)" filter="blur(30px)" />
    <ellipse cx="510" cy="230" rx="60" ry="40" fill="rgba(255, 255, 255, 0.45)" filter="blur(15px)" />
    <ellipse cx="320" cy="290" rx="70" ry="50" fill="rgba(255, 255, 255, 0.38)" filter="blur(15px)" />
    <rect x="510" y="30" width="260" height="65" rx="10" fill="rgba(15, 23, 42, 0.78)" />
    <text x="528" y="58" fill="#f8fafc" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-weight="700" font-size="16">PROGRESS (DAY 30)</text>
    <text x="528" y="78" fill="#5eead4" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-weight="500" font-size="12">Barrier Restored • Luminous Clarity</text>
</svg>
`);

let journeySliderPos = 50;

function loadJourneyPhotos() {
    const beforeImg = document.getElementById("journeyBeforeImg");
    const afterImg = document.getElementById("journeyAfterImg");
    if (!beforeImg || !afterImg) return;

    let saved = null;
    try {
        saved = JSON.parse(localStorage.getItem(JOURNEY_PHOTOS_KEY) || "null");
    } catch (e) {}

    beforeImg.src = (saved && saved.baseline) ? saved.baseline : DEFAULT_BASELINE_SVG;
    afterImg.src = (saved && saved.current) ? saved.current : DEFAULT_CURRENT_SVG;
}

function setJourneySliderPosition(percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    journeySliderPos = clamped;

    const handle = document.getElementById("journeyHandle");
    const beforeLayer = document.getElementById("journeyBeforeLayer");

    if (handle) {
        handle.style.left = `${clamped}%`;
        handle.setAttribute("aria-valuenow", Math.round(clamped));
    }
    if (beforeLayer) {
        beforeLayer.style.width = `${clamped}%`;
    }
}

function initSkinJourneySlider() {
    loadJourneyPhotos();

    const viewport = document.getElementById("journeyViewport");
    const handle = document.getElementById("journeyHandle");
    if (!viewport || !handle) return;

    setJourneySliderPosition(50);

    let isDragging = false;

    function onPointerMove(clientX) {
        const rect = viewport.getBoundingClientRect();
        if (rect.width <= 0) return;
        const x = clientX - rect.left;
        const percent = (x / rect.width) * 100;
        setJourneySliderPosition(percent);
    }

    handle.addEventListener("pointerdown", (e) => {
        isDragging = true;
        handle.setPointerCapture(e.pointerId);
        e.preventDefault();
    });

    viewport.addEventListener("pointerdown", (e) => {
        if (e.target !== handle && !handle.contains(e.target)) {
            isDragging = true;
            onPointerMove(e.clientX);
        }
    });

    window.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        onPointerMove(e.clientX);
    });

    window.addEventListener("pointerup", () => {
        isDragging = false;
    });

    window.addEventListener("pointercancel", () => {
        isDragging = false;
    });

    // Keyboard support
    handle.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
            setJourneySliderPosition(journeySliderPos - 5);
            e.preventDefault();
        } else if (e.key === "ArrowRight") {
            setJourneySliderPosition(journeySliderPos + 5);
            e.preventDefault();
        }
    });
}

function handleJourneyPhotoUpload(event, type) {
    const file = event.target?.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("Please select a valid image file.", "error");
        return;
    }

    const reader = new FileReader();
    reader.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            // Compress image to max 900px wide
            const canvas = document.createElement("canvas");
            const maxDimension = 900;
            let width = img.width;
            let height = img.height;

            if (width > maxDimension || height > maxDimension) {
                if (width > height) {
                    height = Math.round((height * maxDimension) / width);
                    width = maxDimension;
                } else {
                    width = Math.round((width * maxDimension) / height);
                    height = maxDimension;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);

            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.85);

            let stored = {};
            try {
                stored = JSON.parse(localStorage.getItem(JOURNEY_PHOTOS_KEY) || "{}");
            } catch (err) {}

            stored[type] = compressedBase64;
            stored.lastUpdated = Date.now();
            localStorage.setItem(JOURNEY_PHOTOS_KEY, JSON.stringify(stored));

            loadJourneyPhotos();
            if (typeof triggerCloudSync === "function") triggerCloudSync();
            showToast(`${type === "baseline" ? "Day 1 Baseline" : "Current progress"} photo updated!`, "success");
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}
window.handleJourneyPhotoUpload = handleJourneyPhotoUpload;

function resetJourneyPhotos() {
    localStorage.removeItem(JOURNEY_PHOTOS_KEY);
    loadJourneyPhotos();
    setJourneySliderPosition(50);
    if (typeof triggerCloudSync === "function") triggerCloudSync();
    showToast("Reset to clinical comparison demo photos.", "info");
}
window.resetJourneyPhotos = resetJourneyPhotos;

// ==========================================================================
// FEATURE 4: "MY VANITY" PRODUCT EXPIRY & PAO TRACKER
// ==========================================================================
const VANITY_STORAGE_KEY = "skincare_vanity_items";

const DEFAULT_VANITY_ITEMS = [
    {
        id: "vanity-1",
        name: "CeraVe Hydrating Facial Cleanser",
        category: "Cleanser",
        paoMonths: 12,
        dateOpened: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    },
    {
        id: "vanity-2",
        name: "SkinCeuticals C E Ferulic (Vitamin C)",
        category: "Serum",
        paoMonths: 3,
        dateOpened: new Date(Date.now() - 82 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    },
    {
        id: "vanity-3",
        name: "La Roche-Posay Anthelios Invisible SPF 50+",
        category: "SPF",
        paoMonths: 6,
        dateOpened: new Date(Date.now() - 210 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
    }
];

function getVanityItems() {
    try {
        const raw = localStorage.getItem(VANITY_STORAGE_KEY);
        if (!raw) {
            localStorage.setItem(VANITY_STORAGE_KEY, JSON.stringify(DEFAULT_VANITY_ITEMS));
            return DEFAULT_VANITY_ITEMS;
        }
        return JSON.parse(raw);
    } catch (e) {
        return DEFAULT_VANITY_ITEMS;
    }
}

function saveVanityItems(items) {
    localStorage.setItem(VANITY_STORAGE_KEY, JSON.stringify(items));
}

function getCategoryIcon(cat) {
    const icons = {
        "Cleanser": "🧴",
        "Serum": "💧",
        "Moisturizer": "🌿",
        "SPF": "🛡️",
        "Treatment": "🧪",
        "Eye Cream": "👁️"
    };
    return icons[cat] || "✨";
}

function renderVanityShelf() {
    const grid = document.getElementById("vanityShelfGrid");
    const countTotal = document.getElementById("vanityTotalCount");
    const countWarning = document.getElementById("vanityWarningCount");
    const countExpired = document.getElementById("vanityExpiredCount");

    if (!grid) return;

    const items = getVanityItems();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const msPerDay = 1000 * 60 * 60 * 24;

    let warningCount = 0;
    let expiredCount = 0;

    if (items.length === 0) {
        grid.innerHTML = `
            <div class="vanity-empty-shelf">
                <span class="empty-shelf-icon">🧴</span>
                <h4>Your Vanity Shelf is Empty</h4>
                <p>Add your skincare formulas above to track PAO and never apply expired actives again.</p>
            </div>
        `;
        if (countTotal) countTotal.textContent = "0";
        if (countWarning) countWarning.textContent = "0";
        if (countExpired) countExpired.textContent = "0";
        return;
    }

    const cardsHtml = items.map((item) => {
        const openedDate = new Date(item.dateOpened);
        const expiryDate = new Date(openedDate);
        expiryDate.setMonth(expiryDate.getMonth() + parseInt(item.paoMonths || 6));

        const daysRemaining = Math.ceil((expiryDate - today) / msPerDay);
        const totalDurationDays = Math.max(1, Math.ceil((expiryDate - openedDate) / msPerDay));
        const freshnessPercent = Math.max(0, Math.min(100, Math.round((daysRemaining / totalDurationDays) * 100)));

        let statusBadgeHtml = "";
        let barClass = "bar-fresh";
        let cardAlertClass = "";

        // Prompt requirements:
        // If days remaining <= 14: Mark with an amber badge "Expiring Soon"
        // If days remaining <= 0: Mark with a red badge "Expired — Replace"
        if (daysRemaining <= 0) {
            expiredCount++;
            statusBadgeHtml = `<span class="vanity-status-badge badge-expired">🔴 Expired — Replace</span>`;
            barClass = "bar-expired";
            cardAlertClass = "item-expired";
        } else if (daysRemaining <= 14) {
            warningCount++;
            statusBadgeHtml = `<span class="vanity-status-badge badge-warning">🟡 Expiring Soon (${daysRemaining}d left)</span>`;
            barClass = "bar-warning";
            cardAlertClass = "item-warning";
        } else {
            statusBadgeHtml = `<span class="vanity-status-badge badge-fresh">🟢 Fresh (${daysRemaining}d left)</span>`;
            barClass = "bar-fresh";
        }

        const formattedExpiry = expiryDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
        const formattedOpened = openedDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

        return `
            <div class="vanity-item-card ${cardAlertClass}">
                <div class="vanity-item-header">
                    <div class="vanity-cat-pill">
                        <span class="cat-icon">${getCategoryIcon(item.category)}</span>
                        <span>${item.category}</span>
                    </div>
                    <button type="button" class="vanity-delete-btn" onclick="deleteVanityItem('${item.id}')" title="Remove from shelf">&times;</button>
                </div>
                <h4 class="vanity-product-name">${item.name}</h4>
                <div class="vanity-meta-row">
                    <span class="vanity-pao-tag">${item.paoMonths}M PAO</span>
                    <span class="vanity-date-tag">Opened: ${formattedOpened}</span>
                </div>
                <div class="vanity-progress-wrap">
                    <div class="progress-bar-track">
                        <div class="progress-bar-fill ${barClass}" style="width: ${freshnessPercent}%"></div>
                    </div>
                    <div class="progress-meta-row">
                        <span class="freshness-text">${freshnessPercent}% Fresh</span>
                        <span class="expiry-target-text">Expires ${formattedExpiry}</span>
                    </div>
                </div>
                <div class="vanity-card-footer">
                    ${statusBadgeHtml}
                </div>
            </div>
        `;
    }).join("");

    grid.innerHTML = cardsHtml;

    if (countTotal) countTotal.textContent = items.length;
    if (countWarning) countWarning.textContent = warningCount;
    if (countExpired) countExpired.textContent = expiredCount;

    if (lastGeneratedRoutine && document.getElementById("amStepsList")) {
        renderRoutineResults(lastGeneratedRoutine, lastGeneratedSafetyProfile, false, false);
    }
    if (typeof updateOverviewTelemetry === "function") updateOverviewTelemetry();
}

function handleAddVanityItem(event) {
    if (event && event.preventDefault) event.preventDefault();
    const nameInput = document.getElementById("vanityName");
    const categorySelect = document.getElementById("vanityCategory");
    const paoSelect = document.getElementById("vanityPAO");
    const dateInput = document.getElementById("vanityDateOpened");

    const name = nameInput?.value?.trim();
    const category = categorySelect?.value || "Serum";
    const paoMonths = parseInt(paoSelect?.value || "6");
    const dateOpened = dateInput?.value || getTodayKey();

    if (!name) {
        showToast("Please enter a product name.", "error");
        return;
    }

    const newItem = {
        id: "vanity-" + Date.now(),
        name,
        category,
        paoMonths,
        dateOpened
    };

    const items = getVanityItems();
    items.unshift(newItem);
    saveVanityItems(items);
    if (typeof triggerCloudSync === "function") triggerCloudSync();

    if (nameInput) nameInput.value = "";
    renderVanityShelf();
    showToast(`Added "${name}" to your vanity shelf!`, "success");
}
window.handleAddVanityItem = handleAddVanityItem;

function deleteVanityItem(id) {
    const items = getVanityItems().filter(x => x.id !== id);
    saveVanityItems(items);
    if (typeof triggerCloudSync === "function") triggerCloudSync();
    renderVanityShelf();
    showToast("Product removed from shelf.", "info");
}
window.deleteVanityItem = deleteVanityItem;

function initVanityTracker() {
    const dateInput = document.getElementById("vanityDateOpened");
    if (dateInput && !dateInput.value) {
        dateInput.value = getTodayKey();
    }
    renderVanityShelf();
}

// ==========================================================================
// FEATURE 5: DAILY FLARE-UP & LIFESTYLE LOGGER
// ==========================================================================
const LIFESTYLE_STORAGE_KEY = "skincare_daily_logs";

function getLifestyleLogs() {
    try {
        return JSON.parse(localStorage.getItem(LIFESTYLE_STORAGE_KEY) || "{}");
    } catch (e) {
        return {};
    }
}

function saveLifestyleLogs(logs) {
    localStorage.setItem(LIFESTYLE_STORAGE_KEY, JSON.stringify(logs));
}

function selectLifestyleChip(field, value, btn) {
    const parent = btn.parentElement;
    if (parent) {
        parent.querySelectorAll(".lifestyle-chip").forEach(b => b.classList.remove("active"));
    }
    btn.classList.add("active");
    autoSaveTodayLifestyle();
}
window.selectLifestyleChip = selectLifestyleChip;

function handleDietTriggerChange(checkbox) {
    if (checkbox.value === "None" && checkbox.checked) {
        document.querySelectorAll('input[name="dietTrigger"]').forEach(cb => {
            if (cb.value !== "None") cb.checked = false;
        });
    } else if (checkbox.checked && checkbox.value !== "None") {
        const noneCb = document.querySelector('input[name="dietTrigger"][value="None"]');
        if (noneCb) noneCb.checked = false;
    }
    autoSaveTodayLifestyle();
}
window.handleDietTriggerChange = handleDietTriggerChange;

function getTodayLifestyleFromUI() {
    const sleepChip = document.querySelector('#sleepChips .lifestyle-chip.active');
    const stressChip = document.querySelector('#stressChips .lifestyle-chip.active');
    const skinFeelChip = document.querySelector('#skinFeelChips .lifestyle-chip.active');

    const dietTriggers = [];
    document.querySelectorAll('input[name="dietTrigger"]:checked').forEach(cb => {
        dietTriggers.push(cb.value);
    });
    if (dietTriggers.length === 0) dietTriggers.push("None");

    return {
        sleep: sleepChip?.getAttribute("data-value") || "6–8 hrs",
        stress: stressChip?.getAttribute("data-value") || "Moderate",
        dietTriggers,
        skinFeel: skinFeelChip?.getAttribute("data-value") || "Calm",
        savedAt: new Date().toISOString()
    };
}

function autoSaveTodayLifestyle() {
    const logs = getLifestyleLogs();
    const today = getTodayKey();
    logs[today] = getTodayLifestyleFromUI();
    saveLifestyleLogs(logs);
    if (typeof triggerCloudSync === "function") triggerCloudSync();

    const badge = document.getElementById("lifestyleStatusBadge");
    if (badge) {
        badge.classList.remove("hidden");
        badge.textContent = "✓ Saved for Today";
    }
    updateLifestyleInsight();
    if (typeof updateOverviewTelemetry === "function") updateOverviewTelemetry();
    if (typeof fetchSkinInsights === "function") fetchSkinInsights(false);
}

function handleLifestyleSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    autoSaveTodayLifestyle();
    showToast("Daily lifestyle check-in recorded!", "success");
}
window.handleLifestyleSubmit = handleLifestyleSubmit;

function loadLifestyleTodayCheckin() {
    const logs = getLifestyleLogs();
    const today = getTodayKey();
    const data = logs[today];
    if (!data) return;

    if (data.sleep) {
        document.querySelectorAll('#sleepChips .lifestyle-chip').forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-value") === data.sleep);
        });
    }
    if (data.stress) {
        document.querySelectorAll('#stressChips .lifestyle-chip').forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-value") === data.stress);
        });
    }
    if (data.skinFeel) {
        document.querySelectorAll('#skinFeelChips .lifestyle-chip').forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-value") === data.skinFeel);
        });
    }
    if (Array.isArray(data.dietTriggers)) {
        document.querySelectorAll('input[name="dietTrigger"]').forEach(cb => {
            cb.checked = data.dietTriggers.includes(cb.value);
        });
    }

    const badge = document.getElementById("lifestyleStatusBadge");
    if (badge) {
        badge.classList.remove("hidden");
    }
}

function updateLifestyleInsight() {
    const insightText = document.getElementById("streakInsightText");
    if (!insightText) return;

    const logs = getLifestyleLogs();
    const today = new Date();
    const entries = [];

    // Analyze past 7 days
    for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (logs[k]) {
            entries.push({ date: k, log: logs[k] });
        }
    }

    if (entries.length === 0) {
        // Fallback default note matching prompt exact text
        insightText.textContent = "Past 7 days: Breakouts correlated with High Stress / Low Sleep.";
        return;
    }

    const breakoutDays = entries.filter(e => e.log.skinFeel === "Active Breakout" || e.log.skinFeel === "Dry / Flaky");
    const highStressDays = entries.filter(e => e.log.stress === "High");
    const lowSleepDays = entries.filter(e => e.log.sleep === "< 6 hrs");

    if (breakoutDays.length > 0) {
        const triggers = [];
        if (highStressDays.length > 0) triggers.push("High Stress");
        if (lowSleepDays.length > 0) triggers.push("Low Sleep");
        
        const dietTriggersFound = new Set();
        breakoutDays.forEach(e => {
            (e.log.dietTriggers || []).forEach(t => {
                if (t !== "None") dietTriggersFound.add(t);
            });
        });

        if (dietTriggersFound.size > 0) {
            triggers.push(Array.from(dietTriggersFound).join(" / "));
        }

        const triggerStr = triggers.length > 0 ? triggers.join(" / ") : "High Stress / Low Sleep";
        insightText.textContent = `Past 7 days: Breakouts correlated with ${triggerStr}.`;
    } else {
        const calmCount = entries.filter(e => e.log.skinFeel === "Calm").length;
        insightText.textContent = `Past 7 days: Skin reported Calm on ${calmCount}/${entries.length} logged days. Consistent routines maintained!`;
    }
}
window.updateLifestyleInsight = updateLifestyleInsight;

function initLifestyleLogger() {
    loadLifestyleTodayCheckin();
    updateLifestyleInsight();
    if (typeof updateOverviewTelemetry === "function") updateOverviewTelemetry();
}

function exportRoutinePDF() { window.print(); }
async function handleLikePost(postId, btn, countEl) {
    if (!btn) return;
    const wasLiked = btn.classList.contains("liked");
    let count = parseInt(countEl?.textContent || "0");
    btn.classList.toggle("liked");
    if (countEl) countEl.textContent = wasLiked ? Math.max(0, count - 1) : count + 1;
    try {
        const res = await apiFetch(`/api/community/posts/${postId}/like`, { method: "POST" });
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        if (countEl && typeof data.likesCount === "number") countEl.textContent = data.likesCount;
    } catch (err) {
        btn.classList.toggle("liked"); if (countEl) countEl.textContent = count;
    }
}

// ==================== INGREDIENT SAFETY SCANNER ====================
const COMEDOGENIC_DATABASE = [
    { name: "isopropyl myristate", rating: 5, type: "Highly Comedogenic" },
    { name: "isopropyl palmitate", rating: 4, type: "Comedogenic" },
    { name: "coconut oil", rating: 4, type: "Comedogenic" },
    { name: "cocos nucifera", rating: 4, type: "Comedogenic" },
    { name: "sodium lauryl sulfate", rating: 5, type: "Pore-Clogging & Irritant" },
    { name: "sls", rating: 5, type: "Pore-Clogging & Irritant" },
    { name: "acetylated lanolin", rating: 4, type: "Comedogenic" },
    { name: "algae extract", rating: 5, type: "Highly Comedogenic" },
    { name: "wheat germ oil", rating: 5, type: "Highly Comedogenic" },
    { name: "myristyl myristate", rating: 5, type: "Highly Comedogenic" },
    { name: "laureth-4", rating: 5, type: "Highly Comedogenic" },
    { name: "denatured alcohol", rating: 0, type: "High Irritant / Drying" },
    { name: "alcohol denat", rating: 0, type: "High Irritant / Drying" },
    { name: "fragrance", rating: 0, type: "Common Allergen / Irritant" },
    { name: "parfum", rating: 0, type: "Common Allergen / Irritant" },
    { name: "cocoa butter", rating: 4, type: "Comedogenic" }
];

function analyzeIngredients() {
    const inputEl = document.getElementById("ingredientInput");
    const resultsEl = document.getElementById("checkerResults");
    if (!inputEl || !resultsEl) return;

    const rawText = inputEl.value.trim().toLowerCase();
    if (!rawText) {
        resultsEl.classList.remove("hidden");
        resultsEl.innerHTML = `<div class="flagged-item"><span class="flagged-name">Please paste an ingredient deck to scan.</span></div>`;
        return;
    }

    const ingredients = rawText.split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);
    const flagged = [];

    ingredients.forEach((userIng) => {
        COMEDOGENIC_DATABASE.forEach((item) => {
            if (userIng.includes(item.name)) {
                flagged.push({ detected: userIng, reason: item.type, rating: item.rating });
            }
        });
    });

    resultsEl.classList.remove("hidden");

    if (flagged.length === 0) {
        resultsEl.innerHTML = `
        <div class="clean-status">
          ✅ <strong>No High Comedogenic or Common Irritants Detected!</strong>
          <p style="margin-top: 0.25rem; font-size: 0.85rem; font-weight: normal;">
            Scanned ${ingredients.length} ingredients. All safe for acne-prone skin.
          </p>
        </div>`;
    } else {
        let outputHTML = `<div style="margin-bottom: 0.5rem;"><strong style="color: #b91c1c;">⚠️ Flagged ${flagged.length} Potential Issue(s):</strong></div>`;
        flagged.forEach((f) => {
            outputHTML += `
        <div class="flagged-item">
          <div>
            <div class="flagged-name">${f.detected}</div>
            <div style="font-size: 0.8rem; color: #7f1d1d;">${f.reason}</div>
          </div>
          <span class="flagged-meta">${f.rating ? `Score: ${f.rating}/5` : "Caution"}</span>
        </div>`;
        });
        resultsEl.innerHTML = outputHTML;
    }
}
window.analyzeIngredients = analyzeIngredients;

// ==================== DAILY ROUTINE TRACKER ====================
const TRACKER_STORAGE_KEY = "skincare_daily_tracker";
const ADOPTED_REGIMEN_KEY = "skincare_adopted_regimen";
const ADOPTED_CHECKS_KEY = "skincare_adopted_checks";

function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getAdoptedChecks() {
    const today = getTodayKey();
    const raw = JSON.parse(localStorage.getItem(ADOPTED_CHECKS_KEY) || "{}");
    if (raw.date !== today) {
        return { date: today, am: {}, pm: {} };
    }
    return raw;
}

function saveAdoptedChecks(checks) {
    localStorage.setItem(ADOPTED_CHECKS_KEY, JSON.stringify(checks));
}

function renderAdoptedTrackerUI() {
    const container = document.getElementById("trackerChecklistContainer") || document.querySelector(".tracker-checklist");
    if (!container) return;

    const savedRegimen = JSON.parse(localStorage.getItem(ADOPTED_REGIMEN_KEY) || "null");
    const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
    const today = getTodayKey();
    const checks = getAdoptedChecks();

    if (!savedRegimen || (!savedRegimen.am?.length && !savedRegimen.pm?.length)) {
        container.innerHTML = `
            <label class="check-container">
                <input type="checkbox" id="checkAM" onchange="handleRoutineCheck('am')" ${trackerData.am && trackerData.currentDay === today ? "checked" : ""} />
                <span class="check-label">☀️ Morning (AM) Routine Completed</span>
            </label>
            <label class="check-container">
                <input type="checkbox" id="checkPM" onchange="handleRoutineCheck('pm')" ${trackerData.pm && trackerData.currentDay === today ? "checked" : ""} />
                <span class="check-label">🌙 Evening (PM) Routine Completed</span>
            </label>
            <div class="tracker-hint-box">
                <small>💡 Generate a routine above and click <strong>"Adopt This Regimen"</strong> to sync your exact prescribed products here.</small>
            </div>
        `;
        return;
    }

    const amSteps = savedRegimen.am || [];
    const pmSteps = savedRegimen.pm || [];

    const amCheckedCount = amSteps.filter((_, i) => !!checks.am[i]).length;
    const pmCheckedCount = pmSteps.filter((_, i) => !!checks.pm[i]).length;

    const isAmAllDone = amSteps.length > 0 && amCheckedCount === amSteps.length;
    const isPmAllDone = pmSteps.length > 0 && pmCheckedCount === pmSteps.length;

    let html = `
        <div class="adopted-regimen-banner">
            <div class="adopted-regimen-info">
                <span class="active-badge">✓ Active Clinical Regimen</span>
                <strong>${savedRegimen.title || "Prescribed Skincare Regimen"}</strong>
            </div>
            <button type="button" class="reset-regimen-btn" onclick="clearAdoptedRegimen()" title="Reset to standard tracker">✕ Reset</button>
        </div>
        
        <div class="adopted-routine-group">
            <div class="adopted-group-header">
                <label class="check-container main-routine-check">
                    <input type="checkbox" id="checkAM" onchange="toggleEntireAdoptedGroup('am', this.checked)" ${isAmAllDone || (trackerData.am && trackerData.currentDay === today) ? "checked" : ""} />
                    <span class="check-label"><strong>☀️ Morning (AM) Prescribed Steps</strong></span>
                </label>
                <span class="step-progress-badge ${isAmAllDone ? 'badge-complete' : ''}" id="amProgressBadge">${amCheckedCount}/${amSteps.length} Steps</span>
            </div>
            <div class="adopted-steps-sublist">
                ${amSteps.map((step, idx) => `
                    <label class="adopted-step-item ${checks.am[idx] ? "completed" : ""}">
                        <input type="checkbox" class="sub-step-check" data-type="am" data-idx="${idx}" onchange="handleAdoptedStepCheck('am', ${idx}, this.checked)" ${checks.am[idx] ? "checked" : ""} />
                        <span class="adopted-step-num">0${idx + 1}</span>
                        <span class="adopted-step-title">${step}</span>
                    </label>
                `).join("")}
            </div>
        </div>

        <div class="adopted-routine-group">
            <div class="adopted-group-header">
                <label class="check-container main-routine-check">
                    <input type="checkbox" id="checkPM" onchange="toggleEntireAdoptedGroup('pm', this.checked)" ${isPmAllDone || (trackerData.pm && trackerData.currentDay === today) ? "checked" : ""} />
                    <span class="check-label"><strong>🌙 Evening (PM) Prescribed Steps</strong></span>
                </label>
                <span class="step-progress-badge ${isPmAllDone ? 'badge-complete' : ''}" id="pmProgressBadge">${pmCheckedCount}/${pmSteps.length} Steps</span>
            </div>
            <div class="adopted-steps-sublist">
                ${pmSteps.map((step, idx) => `
                    <label class="adopted-step-item ${checks.pm[idx] ? "completed" : ""}">
                        <input type="checkbox" class="sub-step-check" data-type="pm" data-idx="${idx}" onchange="handleAdoptedStepCheck('pm', ${idx}, this.checked)" ${checks.pm[idx] ? "checked" : ""} />
                        <span class="adopted-step-num">0${idx + 1}</span>
                        <span class="adopted-step-title">${step}</span>
                    </label>
                `).join("")}
            </div>
        </div>
    `;

    container.innerHTML = html;
}
window.renderAdoptedTrackerUI = renderAdoptedTrackerUI;

function handleAdoptedStepCheck(type, idx, isChecked) {
    const checks = getAdoptedChecks();
    if (!checks[type]) checks[type] = {};
    checks[type][idx] = isChecked;
    saveAdoptedChecks(checks);

    const savedRegimen = JSON.parse(localStorage.getItem(ADOPTED_REGIMEN_KEY) || "{}");
    const steps = savedRegimen[type] || [];
    const allChecked = steps.length > 0 && steps.every((_, i) => !!checks[type][i]);

    const masterCheck = document.getElementById(type === "am" ? "checkAM" : "checkPM");
    if (masterCheck) {
        masterCheck.checked = allChecked;
    }

    if (isChecked) {
        const subCheckEl = document.querySelector(`.sub-step-check[data-type="${type}"][data-idx="${idx}"]`);
        if (subCheckEl && typeof triggerParticleBurst === "function") {
            triggerParticleBurst(subCheckEl);
        }
    }

    handleRoutineCheck(type);
    renderAdoptedTrackerUI();
    if (typeof updateStreakAdherenceRing === "function") updateStreakAdherenceRing();
}
window.handleAdoptedStepCheck = handleAdoptedStepCheck;

function toggleEntireAdoptedGroup(type, isChecked) {
    const checks = getAdoptedChecks();
    const savedRegimen = JSON.parse(localStorage.getItem(ADOPTED_REGIMEN_KEY) || "{}");
    const steps = savedRegimen[type] || [];

    if (!checks[type]) checks[type] = {};
    steps.forEach((_, i) => {
        checks[type][i] = isChecked;
    });
    saveAdoptedChecks(checks);

    handleRoutineCheck(type);
    renderAdoptedTrackerUI();
}
window.toggleEntireAdoptedGroup = toggleEntireAdoptedGroup;

function clearAdoptedRegimen() {
    localStorage.removeItem(ADOPTED_REGIMEN_KEY);
    localStorage.removeItem(ADOPTED_CHECKS_KEY);
    renderAdoptedTrackerUI();
    showToast("Reset daily checklist to standard tracker.", "info");
}
window.clearAdoptedRegimen = clearAdoptedRegimen;

function loadRoutineTracker() {
    const data = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    const streakEl = document.getElementById("streakCount");
    const statusMsg = document.getElementById("trackerStatusMsg");

    if (data.lastDate && data.lastDate !== today && data.lastDate !== yesterday) {
        data.streak = 0;
    }

    if (data.currentDay !== today) {
        data.currentDay = today;
        data.am = false;
        data.pm = false;
        localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(data));
    }

    if (streakEl) streakEl.textContent = data.streak || 0;
    if (statusMsg) {
        statusMsg.textContent = data.am && data.pm ? "✨ Both routines completed today!" : "";
    }

    renderAdoptedTrackerUI();
    if (typeof updateStreakAdherenceRing === "function") updateStreakAdherenceRing();
    if (typeof updateLifestyleInsight === "function") updateLifestyleInsight();
    if (typeof loadLifestyleTodayCheckin === "function") loadLifestyleTodayCheckin();
}

// ==================== USER AUTHENTICATION & MODAL ====================
let currentAuthMode = "login"; // "login" or "register"

function updateAuthUI() {
    const token = localStorage.getItem("skin_token") || localStorage.getItem("token") || localStorage.getItem("authToken");
    const email = localStorage.getItem("skin_email");
    const authBtn = document.getElementById("authModalBtn");
    const settingsBtn = document.getElementById("openSettingsBtn");

    if (settingsBtn) {
        if (token) {
            settingsBtn.classList.remove("hidden");
            settingsBtn.style.display = "inline-flex";
        } else {
            settingsBtn.classList.add("hidden");
            settingsBtn.style.display = "none";
        }
    }

    const greetingEl = document.getElementById("topbarUserGreeting");
    const savedName = localStorage.getItem("rememberedGoogleName");
    if (greetingEl) {
        if (token) {
            const label = savedName || email || "Clinical Member";
            greetingEl.textContent = `Good day, ${label}`;
        } else {
            greetingEl.textContent = "Good day • AI Dermatology Studio";
        }
    }

    if (!authBtn) return;

    if (token) {
        authBtn.textContent = "Sign Out";
        authBtn.classList.add("authenticated");
        authBtn.setAttribute("title", email ? `Signed in as ${email}. Click to sign out.` : "Click to sign out");
    } else {
        authBtn.textContent = "Sign In";
        authBtn.classList.remove("authenticated");
        authBtn.removeAttribute("title");
    }
}
window.updateAuthUI = updateAuthUI;

function openAuthModal() {
    const token = localStorage.getItem("skin_token") || localStorage.getItem("token") || localStorage.getItem("authToken");
    if (token) {
        handleSignOut();
        return;
    }

    const modal = document.getElementById("authModal");
    if (!modal) return;

    const errorMsg = document.getElementById("authErrorMsg");
    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.classList.add("hidden");
    }

    modal.classList.remove("hidden");
    modal.classList.add("active");

    const emailInput = document.getElementById("authEmail");
    if (emailInput) {
        setTimeout(() => emailInput.focus(), 100);
    }

    if (typeof initGoogleSignIn === "function") {
        initGoogleSignIn();
    }
    renderRemoveGoogleAccountUI();
}
window.openAuthModal = openAuthModal;

function closeAuthModal() {
    const modal = document.getElementById("authModal");
    if (!modal) return;

    modal.classList.add("hidden");
    modal.classList.remove("active");

    const errorMsg = document.getElementById("authErrorMsg");
    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.classList.add("hidden");
    }
}
window.closeAuthModal = closeAuthModal;

function toggleAuthMode(e) {
    if (e && e.preventDefault) e.preventDefault();
    currentAuthMode = currentAuthMode === "login" ? "register" : "login";

    const titleEl = document.getElementById("authModalTitle");
    const subtitleEl = document.getElementById("authModalSubtitle");
    const submitBtn = document.getElementById("authSubmitBtn");
    const toggleText = document.getElementById("authToggleText");
    const toggleLink = document.getElementById("authToggleLink");
    const errorMsg = document.getElementById("authErrorMsg");

    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.classList.add("hidden");
    }

    if (currentAuthMode === "register") {
        if (titleEl) titleEl.textContent = "Create Account";
        if (subtitleEl) subtitleEl.textContent = "Start tracking your skincare routine and streaks";
        if (submitBtn) submitBtn.textContent = "Create Account";
        if (toggleText) toggleText.textContent = "Already have an account?";
        if (toggleLink) toggleLink.textContent = "Sign In";
    } else {
        if (titleEl) titleEl.textContent = "Sign In";
        if (subtitleEl) subtitleEl.textContent = "Access your personalized routine & sync your streak";
        if (submitBtn) submitBtn.textContent = "Sign In";
        if (toggleText) toggleText.textContent = "Don't have an account?";
        if (toggleLink) toggleLink.textContent = "Register";
    }
}
window.toggleAuthMode = toggleAuthMode;

async function handleAuthSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();

    const emailInput = document.getElementById("authEmail");
    const passwordInput = document.getElementById("authPassword");
    const submitBtn = document.getElementById("authSubmitBtn");
    const errorMsg = document.getElementById("authErrorMsg");

    const email = emailInput?.value.trim();
    const password = passwordInput?.value.trim();

    if (!email || !password) {
        if (errorMsg) {
            errorMsg.textContent = "Please fill in all fields.";
            errorMsg.classList.remove("hidden");
        }
        return;
    }

    if (password.length < 6) {
        if (errorMsg) {
            errorMsg.textContent = "Password must be at least 6 characters long.";
            errorMsg.classList.remove("hidden");
        }
        return;
    }

    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = currentAuthMode === "register" ? "Creating Account..." : "Signing In...";
    }
    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.classList.add("hidden");
    }

    const endpoint = currentAuthMode === "register" ? "/api/auth/register" : "/api/auth/login";

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            const errText = data.message || data.error || "Authentication failed. Please try again.";
            if (errorMsg) {
                errorMsg.textContent = errText;
                errorMsg.classList.remove("hidden");
            }
            showToast(errText, "error");
            return;
        }

        // Save skin_token, authToken, and skin_email to localStorage
        localStorage.setItem("skin_token", data.token);
        localStorage.setItem("authToken", data.token);
        localStorage.setItem("skin_email", data.email || email);
        localStorage.setItem("token", data.token);
        if (data.user) {
            localStorage.setItem("user", JSON.stringify(data.user));
        }

        // Hydrate from cloud payload or GET /api/auth/profile
        hydrateUserDataFromCloud(data);

        updateAuthUI();
        closeAuthModal();
        showToast(
            currentAuthMode === "register"
                ? `Account created! Welcome, ${data.email || email}`
                : `Welcome back, ${data.email || email}!`,
            "success"
        );
    } catch (err) {
        console.error("Auth submit error:", err);
        const netErr = "Cannot connect to server. Please try again.";
        if (errorMsg) {
            errorMsg.textContent = netErr;
            errorMsg.classList.remove("hidden");
        }
        showToast(netErr, "error");
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }
    }
}
window.handleAuthSubmit = handleAuthSubmit;

// ============================================================================
// GOOGLE IDENTITY SERVICES (GIS) SIGN-IN & REGISTRATION
// ============================================================================

const GOOGLE_CLIENT_ID = "617618231396-bg7tpm8agijtenmjuqqobaoc0bghjj4p.apps.googleusercontent.com";

function initGoogleSignIn() {
  if (typeof google === 'undefined' || !google.accounts) {
    setTimeout(initGoogleSignIn, 150);
    return;
  }

  google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: handleGoogleCredentialResponse,
    auto_select: false
  });

  const btnContainer = document.getElementById('googleSignInBtn');
  if (btnContainer) {
    btnContainer.innerHTML = '';
    google.accounts.id.renderButton(btnContainer, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: 280
    });
  }

  renderRemoveGoogleAccountUI();
}
window.initGoogleSignIn = initGoogleSignIn;

async function handleGoogleCredentialResponse(response) {
    if (!response || !response.credential) {
        const errorMsg = document.getElementById("authErrorMsg");
        if (errorMsg) {
            errorMsg.textContent = "Google authentication failed: no credential received.";
            errorMsg.classList.remove("hidden");
        }
        showToast("Google authentication failed. No credential received.", "error");
        return;
    }

    const errorMsg = document.getElementById("authErrorMsg");
    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.classList.add("hidden");
    }

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential: response.credential }),
        });

        const data = await res.json();

        if (!res.ok) {
            const errText = data.message || data.error || "Google Sign-In failed. Please try again.";
            if (errorMsg) {
                errorMsg.textContent = errText;
                errorMsg.classList.remove("hidden");
            }
            showToast(errText, "error");
            return;
        }

        // On success: store authToken, run hydrateUserDataFromCloud(), update authentication UI, and close the modal
        localStorage.setItem("authToken", data.token);
        localStorage.setItem("skin_token", data.token);
        localStorage.setItem("token", data.token);
        if (data.email) {
            localStorage.setItem("skin_email", data.email);
        } else if (data.user && data.user.email) {
            localStorage.setItem("skin_email", data.user.email);
        }
        if (data.user) {
            localStorage.setItem("user", JSON.stringify(data.user));
        }

        if (data.user && data.user.email) {
            localStorage.setItem('rememberedGoogleEmail', data.user.email);
            localStorage.setItem('rememberedGoogleName', data.user.name || data.user.email);
        } else if (data.email) {
            localStorage.setItem('rememberedGoogleEmail', data.email);
            localStorage.setItem('rememberedGoogleName', data.email);
        }

        const removeBox = document.getElementById("removeGoogleAccBox");
        if (removeBox) {
            removeBox.remove();
        }

        await hydrateUserDataFromCloud(data);
        updateAuthUI();
        closeAuthModal();

        const displayName = data.user?.name || data.user?.email || data.email || "Google User";
        showToast(`Signed in successfully as ${displayName}!`, "success");
    } catch (err) {
        console.error("Google authentication error:", err);
        const netErr = "Failed to connect to authentication server. Please try again.";
        if (errorMsg) {
            errorMsg.textContent = netErr;
            errorMsg.classList.remove("hidden");
        }
        showToast(netErr, "error");
    }
}
window.handleGoogleCredentialResponse = handleGoogleCredentialResponse;

function renderRemoveGoogleAccountUI() {
    const btnContainer = document.getElementById("googleSignInBtn");
    if (!btnContainer) return;

    const rememberedEmail = localStorage.getItem("rememberedGoogleEmail");
    const isLoggedIn = !!localStorage.getItem("authToken");

    let box = document.getElementById("removeGoogleAccBox");

    if (!rememberedEmail || isLoggedIn) {
        if (box) {
            box.remove();
        }
        return;
    }

    if (!box) {
        box = document.createElement("div");
        box.id = "removeGoogleAccBox";
        box.className = "remove-google-acc-box";
        btnContainer.insertAdjacentElement("afterend", box);
    }

    box.innerHTML = `
        <span class="remembered-account-info" title="${rememberedEmail}">Saved: <strong>${rememberedEmail}</strong></span>
        <button type="button" id="removeGoogleAccBtn" class="remove-google-acc-btn">✕ Remove this account</button>
    `;

    const removeBtn = document.getElementById("removeGoogleAccBtn");
    if (removeBtn) {
        removeBtn.onclick = removeSavedGoogleAccount;
    }
}
window.renderRemoveGoogleAccountUI = renderRemoveGoogleAccountUI;

function removeSavedGoogleAccount() {
    const email = localStorage.getItem("rememberedGoogleEmail");
    localStorage.removeItem("rememberedGoogleEmail");
    localStorage.removeItem("rememberedGoogleName");

    if (window.google?.accounts?.id) {
        google.accounts.id.disableAutoSelect();
        if (email) {
            try {
                google.accounts.id.revoke(email, () => {
                    initGoogleSignIn();
                });
            } catch (err) {
                console.warn("Failed to revoke Google account:", err);
                initGoogleSignIn();
            }
        } else {
            initGoogleSignIn();
        }
    } else {
        initGoogleSignIn();
    }

    const box = document.getElementById("removeGoogleAccBox");
    if (box) {
        box.remove();
    }

    showToast("Google account removed. Please sign in again to use it.", "info");
}
window.removeSavedGoogleAccount = removeSavedGoogleAccount;

function handleSignOut() {
    localStorage.removeItem("skin_token");
    localStorage.removeItem("authToken");
    localStorage.removeItem("skin_email");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    if (window.google?.accounts?.id) {
        google.accounts.id.disableAutoSelect();
    }
    renderRemoveGoogleAccountUI();

    updateAuthUI();
    closeSettingsModal();
    showToast("Signed out successfully", "info");
}
window.handleSignOut = handleSignOut;

function getAuthToken() {
    return localStorage.getItem("authToken") || localStorage.getItem("skin_token") || localStorage.getItem("token");
}
window.getAuthToken = getAuthToken;

// ============================================================================
// USER PROFILE & DATA MANAGEMENT (GDPR / PRIVACY COMPLIANCE)
// ============================================================================

async function openSettingsModal() {
    const token = getAuthToken();
    if (!token) {
        showToast("Please sign in to access account settings.", "info");
        openAuthModal();
        return;
    }

    const modal = document.getElementById("settingsModal");
    if (!modal) return;

    // Optimistic fallback display from local storage
    const email = localStorage.getItem("skin_email") || "User";
    let storedUser = null;
    try {
        storedUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch (e) {}

    const nameEl = document.getElementById("settingsUserName");
    const emailEl = document.getElementById("settingsUserEmail");
    const memberEl = document.getElementById("settingsMemberSince");
    const avatarEl = document.getElementById("settingsUserAvatar");

    if (nameEl) nameEl.textContent = storedUser?.name || email.split("@")[0] || "User";
    if (emailEl) emailEl.textContent = email;
    if (avatarEl) avatarEl.textContent = ((storedUser?.name || email)[0] || "U").toUpperCase();
    if (memberEl) {
        const createdDate = storedUser?.createdAt ? new Date(storedUser.createdAt) : new Date();
        memberEl.textContent = createdDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }

    // Reset password message alert
    const pwMsg = document.getElementById("changePasswordMsg");
    if (pwMsg) {
        pwMsg.textContent = "";
        pwMsg.className = "settings-alert hidden";
    }

    modal.classList.remove("hidden");
    modal.classList.add("active");

    // Fetch fresh profile details from API
    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            const u = data.user || data;
            if (nameEl) nameEl.textContent = u.name || u.email?.split("@")[0] || "User";
            if (emailEl) emailEl.textContent = u.email || email;
            if (avatarEl) avatarEl.textContent = ((u.name || u.email || "U")[0]).toUpperCase();
            if (memberEl && u.createdAt) {
                memberEl.textContent = new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            }
            if (u) {
                localStorage.setItem("user", JSON.stringify(u));
            }
        }
    } catch (err) {
        console.warn("Could not fetch remote profile:", err);
    }
}
window.openSettingsModal = openSettingsModal;

function closeSettingsModal() {
    const modal = document.getElementById("settingsModal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("active");

    const pwMsg = document.getElementById("changePasswordMsg");
    if (pwMsg) {
        pwMsg.textContent = "";
        pwMsg.className = "settings-alert hidden";
    }
    const pwForm = document.getElementById("changePasswordForm");
    if (pwForm) pwForm.reset();
}
window.closeSettingsModal = closeSettingsModal;

async function handleChangePassword(e) {
    if (e && e.preventDefault) e.preventDefault();

    const token = getAuthToken();
    if (!token) {
        showToast("Please sign in to update your password.", "error");
        return;
    }

    const currentPwInput = document.getElementById("currentPasswordInput");
    const newPwInput = document.getElementById("newPasswordInput");
    const submitBtn = document.getElementById("changePasswordBtn");
    const msgEl = document.getElementById("changePasswordMsg");

    const currentPassword = currentPwInput?.value;
    const newPassword = newPwInput?.value;

    if (!currentPassword) {
        if (msgEl) {
            msgEl.textContent = "Please enter your current password.";
            msgEl.className = "settings-alert error";
        }
        return;
    }

    if (!newPassword || newPassword.length < 6) {
        if (msgEl) {
            msgEl.textContent = "New password must be at least 6 characters long.";
            msgEl.className = "settings-alert error";
        }
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Updating...";
    }

    try {
        const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ currentPassword, newPassword })
        });

        const data = await res.json();

        if (!res.ok) {
            const errText = data.message || data.error || "Failed to update password.";
            if (msgEl) {
                msgEl.textContent = errText;
                msgEl.className = "settings-alert error";
            }
            showToast(errText, "error");
            return;
        }

        if (msgEl) {
            msgEl.textContent = "✓ Password updated successfully!";
            msgEl.className = "settings-alert success";
        }
        showToast("Password updated successfully", "success");
        if (currentPwInput) currentPwInput.value = "";
        if (newPwInput) newPwInput.value = "";
    } catch (err) {
        const netErr = "Network error. Could not connect to server.";
        if (msgEl) {
            msgEl.textContent = netErr;
            msgEl.className = "settings-alert error";
        }
        showToast(netErr, "error");
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Update Password";
        }
    }
}
window.handleChangePassword = handleChangePassword;

async function handleExportData() {
    const token = getAuthToken();
    const downloadBtn = document.getElementById("downloadDataBtn");

    if (downloadBtn) {
        downloadBtn.disabled = true;
        downloadBtn.innerHTML = "<span>⏳</span> Exporting Data...";
    }

    try {
        let exportData = null;

        if (token) {
            const res = await fetch(`${API_BASE_URL}/api/auth/export-data`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                exportData = await res.json();
            }
        }

        // Fallback / client data compilation if offline or guest
        if (!exportData) {
            exportData = {
                exportMetadata: {
                    appName: "SkinCare AI",
                    compliance: "GDPR Article 20 - Right to Data Portability",
                    exportedAt: new Date().toISOString()
                },
                profile: {
                    email: localStorage.getItem("skin_email") || "guest_user",
                    exportedAt: new Date().toISOString()
                },
                routineTracker: JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}"),
                vanityShelf: (typeof getVanityItems === "function") ? getVanityItems() : JSON.parse(localStorage.getItem(VANITY_STORAGE_KEY) || "[]"),
                lifestyleLogs: (typeof getLifestyleLogs === "function") ? getLifestyleLogs() : JSON.parse(localStorage.getItem(LIFESTYLE_STORAGE_KEY) || "{}"),
                progressPhotos: JSON.parse(localStorage.getItem(JOURNEY_PHOTOS_KEY) || "{}")
            };
        }

        const dataBlob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
        const downloadUrl = URL.createObjectURL(dataBlob);
        const downloadLink = document.createElement("a");
        downloadLink.href = downloadUrl;
        downloadLink.download = "my-skincare-data.json";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        URL.revokeObjectURL(downloadUrl);

        showToast("Clinical data downloaded successfully (JSON).", "success");
    } catch (err) {
        console.error("Export data error:", err);
        showToast("Failed to export data: " + err.message, "error");
    } finally {
        if (downloadBtn) {
            downloadBtn.disabled = false;
            downloadBtn.innerHTML = "<span>📥</span> Download My Clinical Data";
        }
    }
}
window.handleExportData = handleExportData;

async function handleWipeProgressPhotos() {
    const confirmed = confirm("Are you sure you want to wipe your progress photos? This will permanently delete your Day 1 baseline and Day 30 photos from both cloud storage and device memory.");
    if (!confirmed) return;

    const token = getAuthToken();
    try {
        if (token) {
            await fetch(`${API_BASE_URL}/api/auth/progress-photos`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
        }

        localStorage.removeItem(JOURNEY_PHOTOS_KEY);
        localStorage.removeItem("skincare_progress_photos");

        if (typeof loadJourneyPhotos === "function") loadJourneyPhotos();
        if (typeof setJourneySliderPosition === "function") setJourneySliderPosition(50);

        showToast("Progress photos deleted.", "success");
    } catch (err) {
        console.error("Wipe photos error:", err);
        showToast("Failed to wipe progress photos: " + err.message, "error");
    }
}
window.handleWipeProgressPhotos = handleWipeProgressPhotos;

async function handleDeleteAccount() {
    const confirmation = prompt('Type DELETE to permanently erase your account and all data.');
    if (confirmation !== "DELETE") {
        if (confirmation !== null) {
            showToast("Deletion cancelled. Confirmation text did not match 'DELETE'.", "info");
        }
        return;
    }

    const token = getAuthToken();
    try {
        if (token) {
            const res = await fetch(`${API_BASE_URL}/api/auth/account`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ confirmation: "DELETE" })
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                showToast(data.message || data.error || "Failed to delete account on server.", "error");
                return;
            }
        }

        // Wipe all local records & caches
        localStorage.removeItem("authToken");
        localStorage.removeItem("skin_token");
        localStorage.removeItem("skin_email");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.google?.accounts?.id) {
            google.accounts.id.disableAutoSelect();
        }
        renderRemoveGoogleAccountUI();
        localStorage.removeItem("skincare_vanity_items");
        localStorage.removeItem("skincare_daily_logs");
        localStorage.removeItem("skincare_progress_photos");
        localStorage.removeItem(JOURNEY_PHOTOS_KEY);
        localStorage.removeItem(TRACKER_STORAGE_KEY);

        updateAuthUI();
        if (typeof loadJourneyPhotos === "function") loadJourneyPhotos();
        if (typeof renderVanityShelf === "function") renderVanityShelf();
        if (typeof loadRoutineTracker === "function") loadRoutineTracker();
        closeSettingsModal();

        showToast("Account and all associated clinical data permanently deleted.", "info");
    } catch (err) {
        console.error("Delete account error:", err);
        showToast("Failed to delete account: " + err.message, "error");
    }
}
window.handleDeleteAccount = handleDeleteAccount;


let cloudSyncTimeout = null;

// Debounced PUT /api/auth/sync call to persist updates to MongoDB Atlas
function triggerCloudSync() {
    const token = getAuthToken();
    if (!token) return;

    if (cloudSyncTimeout) {
        clearTimeout(cloudSyncTimeout);
    }

    cloudSyncTimeout = setTimeout(async () => {
        try {
            const tokenNow = getAuthToken();
            if (!tokenNow) return;

            // 1. Vanity items from localStorage
            const localVanity = (typeof getVanityItems === "function") ? getVanityItems() : [];
            const vanity = localVanity.map(i => ({
                name: String(i.name || ""),
                category: String(i.category || ""),
                pao: Number(i.paoMonths || i.pao || 6),
                dateOpened: String(i.dateOpened || "")
            }));

            // 2. Lifestyle logs from localStorage
            const localLogs = (typeof getLifestyleLogs === "function") ? getLifestyleLogs() : {};
            const lifestyleLogs = Object.keys(localLogs).map(dateKey => ({
                date: String(dateKey),
                sleep: String(localLogs[dateKey].sleep || ""),
                stress: String(localLogs[dateKey].stress || ""),
                triggers: Array.isArray(localLogs[dateKey].dietTriggers) ? localLogs[dateKey].dietTriggers : (localLogs[dateKey].triggers || []),
                feel: String(localLogs[dateKey].skinFeel || localLogs[dateKey].feel || "")
            }));

            // 3. Progress photos from localStorage
            let progressPhotos = { baseline: "", current: "" };
            try {
                const photos = JSON.parse(localStorage.getItem(JOURNEY_PHOTOS_KEY) || "{}");
                progressPhotos = {
                    baseline: photos.baseline || "",
                    current: photos.current || ""
                };
            } catch (e) {}

            // 4. Routine history snapshots from localStorage
            const routineHistory = (typeof getRoutineHistory === "function") ? getRoutineHistory() : [];

            await fetch(`${API_BASE_URL}/api/auth/sync`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${tokenNow}`
                },
                body: JSON.stringify({ vanity, lifestyleLogs, progressPhotos, routineHistory })
            });
        } catch (err) {
            console.warn("MongoDB cloud sync error:", err.message);
        }
    }, 600);
}
window.triggerCloudSync = triggerCloudSync;

// Hydrates localStorage with cloud-saved vanity items, lifestyle logs, and progress photos
async function hydrateUserDataFromCloud(cachedData = null) {
    const token = getAuthToken();
    if (!token) return;

    try {
        let profile = cachedData;
        if (!profile || (!profile.vanity && !profile.lifestyleLogs && !profile.progressPhotos)) {
            const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                profile = await res.json();
            }
        }

        if (!profile) return;

        // 1. Streak Status Hydration
        if (typeof profile.streak === "number") {
            const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
            trackerData.streak = profile.streak;
            if (profile.lastStreakDate !== undefined && profile.lastStreakDate !== null) {
                trackerData.lastDate = profile.lastStreakDate;
            }
            if (profile.amCompleted !== undefined) trackerData.am = !!profile.amCompleted;
            if (profile.pmCompleted !== undefined) trackerData.pm = !!profile.pmCompleted;
            localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(trackerData));
            if (typeof loadRoutineTracker === "function") loadRoutineTracker();
        }

        // 2. Vanity Items Hydration
        if (Array.isArray(profile.vanity) && profile.vanity.length > 0) {
            const localVanity = profile.vanity.map((item, idx) => ({
                id: item.id || `vanity-cloud-${idx}-${Date.now()}`,
                name: item.name,
                category: item.category,
                paoMonths: item.pao ?? item.paoMonths ?? 6,
                dateOpened: item.dateOpened
            }));
            if (typeof saveVanityItems === "function") saveVanityItems(localVanity);
            if (typeof renderVanityShelf === "function") renderVanityShelf();
        }

        // 3. Lifestyle Logs Hydration
        if (Array.isArray(profile.lifestyleLogs) && profile.lifestyleLogs.length > 0) {
            const localLogs = (typeof getLifestyleLogs === "function") ? getLifestyleLogs() : {};
            profile.lifestyleLogs.forEach(entry => {
                if (entry.date) {
                    localLogs[entry.date] = {
                        sleep: entry.sleep || "",
                        stress: entry.stress || "",
                        dietTriggers: Array.isArray(entry.triggers) ? entry.triggers : (entry.dietTriggers || []),
                        skinFeel: entry.feel || entry.skinFeel || "",
                        savedAt: entry.date
                    };
                }
            });
            if (typeof saveLifestyleLogs === "function") saveLifestyleLogs(localLogs);
            if (typeof loadLifestyleTodayCheckin === "function") loadLifestyleTodayCheckin();
            if (typeof updateLifestyleInsight === "function") updateLifestyleInsight();
        }

        // 4. Progress Photos Hydration
        if (profile.progressPhotos && (profile.progressPhotos.baseline || profile.progressPhotos.current)) {
            const photoData = {
                baseline: profile.progressPhotos.baseline || "",
                current: profile.progressPhotos.current || "",
                lastUpdated: Date.now()
            };
            localStorage.setItem(JOURNEY_PHOTOS_KEY, JSON.stringify(photoData));
            if (typeof loadJourneyPhotos === "function") loadJourneyPhotos();
            if (typeof setJourneySliderPosition === "function") setJourneySliderPosition(50);
        }

        // 5. Routine History Snapshots Hydration
        if (Array.isArray(profile.routineHistory) && profile.routineHistory.length > 0) {
            if (typeof saveRoutineHistory === "function") {
                saveRoutineHistory(profile.routineHistory);
            } else {
                localStorage.setItem(ROUTINE_HISTORY_KEY, JSON.stringify(profile.routineHistory.slice(0, 8)));
            }
            if (typeof renderRoutineHistoryPanel === "function") {
                renderRoutineHistoryPanel();
            }
        }
    } catch (err) {
        console.warn("Hydrate user data error:", err.message);
    }
}
window.hydrateUserDataFromCloud = hydrateUserDataFromCloud;

// ==========================================================================
// FEATURE 3: ONE-CLICK CLINICAL PDF SUMMARY EXPORT
// ==========================================================================
function buildClinicalReportHTML() {
    const reportContainer = document.getElementById("clinicalPrintReport");
    if (!reportContainer) return;

    // 1. Header Details
    const todayStr = new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
    const patientEmail = localStorage.getItem("skin_email") || "";
    const patientName = localStorage.getItem("rememberedGoogleName") || (patientEmail ? patientEmail.split("@")[0] : "Guest Patient");
    const isPregPrint = !!document.getElementById("pregnancySafeToggle")?.checked;
    const printAllergies = Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);
    const safetyStatusPrint = isPregPrint || printAllergies.length > 0
        ? `${isPregPrint ? "Pregnancy Safe Active" : "Standard Pregnancy"}${printAllergies.length ? ` • Excluded: ${printAllergies.join(", ")}` : ""}`
        : "Standard Active Tolerance";
    const insightsPrintHtml = (typeof window.lastSkinInsights === "object" && window.lastSkinInsights?.summary)
        ? `<section class="print-report-section"><h2 class="print-section-heading">3b. AI Telemetry Insights (${window.lastSkinInsights.source === "groq" ? "Llama 3.3" : "Rule-based"})</h2><p class="print-insight-summary">${escapeHtmlSafe(window.lastSkinInsights.summary)}</p></section>`
        : "";
    const skinTypeEl = document.getElementById("skinType");
    const rawSkinType = skinTypeEl ? skinTypeEl.value : "combination";
    const skinTypeCapitalized = rawSkinType.charAt(0).toUpperCase() + rawSkinType.slice(1) + " Skin";

    const concernEl = document.getElementById("primaryConcern");
    const rawConcern = concernEl ? concernEl.value : "barrier repair";
    const concernLabelMap = {
        acne: "Acne & Blemishes",
        dryness: "Dryness & Flaking",
        hyperpigmentation: "Dark Spots & Pigmentation",
        aging: "Anti-Aging & Fine Lines",
        redness: "Redness & Barrier Sensitivity",
        "barrier repair": "Barrier Restoration & Redness"
    };
    const primaryConcern = concernLabelMap[rawConcern] || (rawConcern.charAt(0).toUpperCase() + rawConcern.slice(1));

    // 2. Climate & Environmental Context
    let climateTemp = "22°C";
    let climateHumidity = "45%";
    let climateUV = "5.0";
    let uvAdvice = "Moderate UV index — Daily broad-spectrum SPF 50 recommended.";
    let humAdvice = "Balanced atmospheric humidity. Standard hydration protocol sufficient.";

    if (currentClimateData) {
        climateTemp = `${currentClimateData.temp}°C`;
        climateHumidity = `${currentClimateData.humidity}%`;
        const uvNum = Number(currentClimateData.uv !== undefined ? currentClimateData.uv : currentClimateData.uvIndex) || 5;
        climateUV = `${uvNum}`;
        if (uvNum >= 6) {
            uvAdvice = "HIGH UV INDEX: Mandate high-PA mineral/hybrid SPF 50 photoprotection and 2-hour reapplication.";
        } else if (uvNum < 3) {
            uvAdvice = "LOW UV INDEX: Standard morning broad-spectrum SPF 30-50 daily defense.";
        }
        if (currentClimateData.humidity < 40) {
            humAdvice = "LOW HUMIDITY (<40%): High TEWL risk. Prioritize barrier occlusives (ceramides, squalane, panthenol).";
        }
    } else {
        const tempEl = document.getElementById("climateTemp");
        const humEl = document.getElementById("climateHumidity");
        const uvEl = document.getElementById("climateUVValue");
        if (tempEl && !tempEl.textContent.includes("--")) climateTemp = tempEl.textContent.trim();
        if (humEl && !humEl.textContent.includes("--")) climateHumidity = humEl.textContent.replace("💧", "").trim();
        if (uvEl && !uvEl.textContent.includes("--")) climateUV = uvEl.textContent.trim();
    }

    // 3. Prescribed AM & PM Regimen
    const routine = lastGeneratedRoutine || {
        am: [
            "Gentle Balancing Gel Cleanser",
            "5% Niacinamide + Zinc Serum",
            "Lightweight Barrier Restorative Lotion",
            "Broad-Spectrum Hydrating Sunscreen SPF 50"
        ],
        pm: [
            "Jojoba Oil Pre-Cleanse",
            "Squalane Hydrating Cleanser",
            "Ceramide Deep Repair Complex",
            "Overnight Barrier Restorative Cream"
        ]
    };

    const extractActiveAndDirection = (step, timeOfDay) => {
        const lower = step.toLowerCase();
        let active = "Glycerin & Lipids";
        if (lower.includes("niacinamide")) active = "Niacinamide + Zinc";
        else if (lower.includes("spf") || lower.includes("sunscreen")) active = "Broad-Spectrum SPF 50+";
        else if (lower.includes("centella") || lower.includes("cica")) active = "Centella Asiatica";
        else if (lower.includes("ceramide")) active = "Ceramide NP/AP/EOP";
        else if (lower.includes("azelaic")) active = "10% Azelaic Acid";
        else if (lower.includes("hyaluronic")) active = "Hyaluronic Acid";
        else if (lower.includes("salicylic") || lower.includes("bha")) active = "Salicylic Acid (BHA)";
        else if (lower.includes("retin")) active = "Encapsulated Retinal";
        else if (lower.includes("squalane")) active = "Plant Squalane";
        else if (lower.includes("vitamin c") || lower.includes("ascorbic")) active = "Ascorbic Acid (Vit C)";
        else if (lower.includes("jojoba")) active = "Jojoba Esters";
        else if (lower.includes("cleanse") || lower.includes("wash")) active = "Gentle Amino Surfactants";

        let direction = timeOfDay === "am"
            ? "Apply evenly to damp skin each morning and press in gently."
            : "Smooth over clean skin nightly to nourish and repair your barrier.";

        if (lower.includes("cleanse") || lower.includes("wash")) {
            direction = "Massage 1-2 pumps onto damp skin for 60 seconds with lukewarm water, then rinse thoroughly.";
        } else if (lower.includes("pre-cleanse") || lower.includes("oil") || lower.includes("balm")) {
            direction = "Warm in dry hands, massage over dry skin to dissolve sunscreen and sebum, then emulsify with water.";
        } else if (lower.includes("spf") || lower.includes("sunscreen")) {
            direction = "Apply 2 generous finger-lengths evenly across face, neck, and ears as your final AM step.";
        } else if (lower.includes("serum") || lower.includes("acid") || lower.includes("treatment")) {
            direction = "Dispense 3-4 drops onto fingertips and pat into skin before heavier creams.";
        } else if (lower.includes("retin")) {
            direction = "Apply a pea-sized amount onto dry skin 2-3 nights weekly; buffer with moisturizer if sensitive.";
        } else if (lower.includes("moistur") || lower.includes("lotion") || lower.includes("cream")) {
            direction = "Smooth a nickel-sized amount over face and neck to lock in active ingredients.";
        }

        return { active, direction };
    };

    const renderPrintSteps = (steps, timeOfDay) => {
        return (steps || []).map((step, idx) => {
            const { active, direction } = extractActiveAndDirection(step, timeOfDay);
            return `
                <li class="print-step-item">
                    <div class="print-step-top">
                        <span class="print-step-title">Step ${idx + 1}: ${step}</span>
                        <span class="print-active-badge">✨ ${active}</span>
                    </div>
                    <p class="print-step-dir">Directions: ${direction}</p>
                </li>
            `;
        }).join("");
    };

    // 4. Adherence & Habit Metrics
    const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
    const streakDays = trackerData.streak || 0;
    const complianceRate = Math.min(100, Math.max(70, Math.round((streakDays / 30) * 100) || 88));
    const insightEl = document.getElementById("streakInsightText");
    const lifestyleInsight = insightEl?.textContent || "Past 7 days: Breakouts correlated with High Stress / Low Sleep. Centella and barrier ceramides recommended.";

    // 5. Vanity Shelf Expiry Audit
    const vanityItems = (typeof getVanityItems === "function") ? getVanityItems() : [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const msPerDay = 1000 * 60 * 60 * 24;

    const vanityRowsHtml = vanityItems.length === 0 ? `
        <tr>
            <td colspan="6" style="text-align:center; padding: 10px; color: #64748b;">No active vanity products logged on shelf.</td>
        </tr>
    ` : vanityItems.map(item => {
        const openedDate = new Date(item.dateOpened);
        const expiryDate = new Date(openedDate);
        expiryDate.setMonth(expiryDate.getMonth() + parseInt(item.paoMonths || 6));
        const daysRemaining = Math.ceil((expiryDate - today) / msPerDay);

        let statusBadge = "";
        let warningText = "None (Stable)";

        const nameLower = (item.name || "").toLowerCase();
        const isOxidationProne = nameLower.includes("vitamin c") || nameLower.includes("ascorbic") || nameLower.includes("retin");

        if (daysRemaining <= 0) {
            statusBadge = `<span class="print-badge-expired">🔴 Expired (${Math.abs(daysRemaining)}d ago)</span>`;
            warningText = `<span class="print-warning-text">⚠️ Discard immediately. High contamination & degradation risk.</span>`;
        } else if (daysRemaining <= 14) {
            statusBadge = `<span class="print-badge-warning">🟡 Expiring (${daysRemaining}d left)</span>`;
            warningText = isOxidationProne 
                ? `<span class="print-warning-text">⚠️ Inspect color & odor (active oxidation risk).</span>`
                : "Expiring within 2 weeks; schedule replacement.";
        } else {
            statusBadge = `<span class="print-badge-fresh">🟢 Fresh (${daysRemaining}d left)</span>`;
            if (isOxidationProne && daysRemaining < 60) {
                warningText = "Store in a cool, dark location away from direct sunlight.";
            }
        }

        const formattedExpiry = expiryDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
        const formattedOpened = openedDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

        return `
            <tr>
                <td><strong>${item.name}</strong></td>
                <td>${item.category}</td>
                <td>${item.paoMonths}M PAO</td>
                <td>${formattedOpened}</td>
                <td>${statusBadge} (Expires ${formattedExpiry})</td>
                <td>${warningText}</td>
            </tr>
        `;
    }).join("");

    reportContainer.innerHTML = `
        <header class="print-report-header">
            <div class="print-clinic-brand">
                <span class="print-clinic-badge">CLINICAL DERMATOLOGY PROTOCOL &bull; ADHERENCE DOSSIER</span>
                <h1 class="print-report-title">Personalized Dermatological Regimen &amp; Adherence Summary</h1>
                <div style="font-size: 8pt; color: #475569;">Prepared by SkinCare AI Clinical Engine for Patient Self-Care &amp; Dermatologist Consultation</div>
            </div>
            <div class="print-meta-box">
                <div><strong>Patient:</strong> ${escapeHtmlSafe(patientName)}${patientEmail ? ` (${escapeHtmlSafe(patientEmail)})` : ""}</div>
                <div><strong>Report Date:</strong> ${todayStr}</div>
                <div><strong>Safety Gate:</strong> ${escapeHtmlSafe(safetyStatusPrint)}</div>
                <div><strong>Regimen Ref:</strong> CLIN-AI-${Date.now().toString().slice(-6)}</div>
            </div>
        </header>

        <div class="print-patient-summary-grid">
            <div class="print-summary-card">
                <span class="print-card-label">Target Skin Type</span>
                <span class="print-card-val">${skinTypeCapitalized}</span>
            </div>
            <div class="print-summary-card">
                <span class="print-card-label">Primary Clinical Concern</span>
                <span class="print-card-val">${primaryConcern}</span>
            </div>
            <div class="print-summary-card">
                <span class="print-card-label">Current Regimen Phase</span>
                <span class="print-card-val print-badge-active">Barrier Repair &amp; Maintenance</span>
            </div>
        </div>

        <section class="print-report-section">
            <h2 class="print-section-heading">1. Climate &amp; Environmental Context</h2>
            <div class="print-climate-grid">
                <div class="print-climate-cell">
                    <span class="print-cell-label">Live UV Index</span>
                    <span class="print-cell-val">UV ${climateUV}</span>
                    <p class="print-cell-note">${uvAdvice}</p>
                </div>
                <div class="print-climate-cell">
                    <span class="print-cell-label">Relative Humidity</span>
                    <span class="print-cell-val">💧 ${climateHumidity}</span>
                    <p class="print-cell-note">${humAdvice}</p>
                </div>
                <div class="print-climate-cell">
                    <span class="print-cell-label">Ambient Temperature</span>
                    <span class="print-cell-val">🌡️ ${climateTemp}</span>
                    <p class="print-cell-note">Prescribed lipid barrier support calibrated to current thermal conditions.</p>
                </div>
            </div>
        </section>

        <section class="print-report-section">
            <h2 class="print-section-heading">2. Prescribed AM &amp; PM Regimen</h2>
            <div class="print-routine-two-col">
                <div class="print-routine-col">
                    <h3 class="print-routine-heading">☀️ Morning Regimen (AM Protocol)</h3>
                    <ol class="print-steps-list">
                        ${renderPrintSteps(routine.am, "am")}
                    </ol>
                </div>
                <div class="print-routine-col">
                    <h3 class="print-routine-heading">🌙 Evening Regimen (PM Protocol)</h3>
                    <ol class="print-steps-list">
                        ${renderPrintSteps(routine.pm, "pm")}
                    </ol>
                </div>
            </div>
        </section>

        <section class="print-report-section">
            <h2 class="print-section-heading">3. Adherence &amp; Habit Metrics</h2>
            <div class="print-adherence-grid">
                <div class="print-stat-card">
                    <span class="print-stat-number">${streakDays} Days</span>
                    <span class="print-stat-label">Consecutive Regimen Streak</span>
                </div>
                <div class="print-stat-card">
                    <span class="print-stat-number">${complianceRate}%</span>
                    <span class="print-stat-label">30-Day Protocol Compliance</span>
                </div>
                <div class="print-stat-card">
                    <span class="print-stat-subheading">7-Day Lifestyle Correlation Analysis</span>
                    <p class="print-insight-summary">${lifestyleInsight}</p>
                </div>
            </div>
        </section>
        ${insightsPrintHtml}

        <section class="print-report-section">
            <h2 class="print-section-heading">4. Vanity Shelf Expiry &amp; Oxidation Audit</h2>
            <table class="print-vanity-table">
                <thead>
                    <tr>
                        <th>Product Formula</th>
                        <th>Category</th>
                        <th>PAO</th>
                        <th>Date Opened</th>
                        <th>Freshness / Expiration Status</th>
                        <th>Dermatological Warning</th>
                    </tr>
                </thead>
                <tbody>
                    ${vanityRowsHtml}
                </tbody>
            </table>
        </section>

        <footer class="print-report-footer">
            <p>Confidential &bull; SkinCare AI Clinical Regimen Dossier &bull; Intended for personal regimen tracking and board-certified dermatologist review. Always conduct a 48-hour patch test before introducing new clinical active formulations.</p>
        </footer>
    `;
}

// Handler wired to #exportSummaryBtn
function exportDermatologistSummary() {
    buildClinicalReportHTML();
    window.print();
}
window.exportDermatologistSummary = exportDermatologistSummary;
window.buildClinicalReportHTML = buildClinicalReportHTML;

async function syncStreakToCloud(trackerData) {
    const token = getAuthToken();
    if (!token) return;

    try {
        await fetch(`${API_BASE_URL}/api/auth/streak`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                streak: trackerData.streak || 0,
                lastStreakDate: trackerData.lastDate || null,
                amCompleted: !!trackerData.am,
                pmCompleted: !!trackerData.pm
            })
        });
    } catch (e) {
        console.warn("MongoDB streak sync skipped:", e.message);
    }
}

// Lightweight Particle Burst Celebration (Requirement 5)
function triggerParticleBurst(anchorEl) {
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const burstContainer = document.createElement("div");
    burstContainer.className = "particle-burst";
    burstContainer.style.position = "fixed";
    burstContainer.style.left = `${rect.left + rect.width / 2}px`;
    burstContainer.style.top = `${rect.top + rect.height / 2}px`;

    const colors = ["#003276", "#0d9488", "#0284c7", "#f59e0b", "#ec4899", "#8b5cf6"];
    const particleCount = 8;
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement("span");
        particle.className = "burst-particle";
        const angle = (i * (360 / particleCount)) * (Math.PI / 180);
        const dist = 28 + Math.random() * 16;
        const tx = Math.round(Math.cos(angle) * dist);
        const ty = Math.round(Math.sin(angle) * dist);
        particle.style.setProperty("--tx", `${tx}px`);
        particle.style.setProperty("--ty", `${ty}px`);
        particle.style.setProperty("--particle-color", colors[i % colors.length]);
        burstContainer.appendChild(particle);
    }

    document.body.appendChild(burstContainer);
    setTimeout(() => {
        if (burstContainer.parentElement) burstContainer.remove();
    }, 700);
}
window.triggerParticleBurst = triggerParticleBurst;

// Animated Circular Adherence Ring Tracker (Requirement 3 & 5)
function updateStreakAdherenceRing() {
    const ring = document.getElementById("routineAdherenceRing");
    const pctEl = document.getElementById("routineAdherencePct");
    if (!ring && !pctEl) return;

    let ratio = 0;
    const savedRegimen = JSON.parse(localStorage.getItem(ADOPTED_REGIMEN_KEY) || "null");
    const today = getTodayKey();

    if (savedRegimen && ((savedRegimen.am && savedRegimen.am.length) || (savedRegimen.pm && savedRegimen.pm.length))) {
        const checks = getAdoptedChecks();
        const amSteps = savedRegimen.am || [];
        const pmSteps = savedRegimen.pm || [];
        const total = amSteps.length + pmSteps.length;
        if (total > 0) {
            const amDone = amSteps.filter((_, i) => !!checks.am?.[i]).length;
            const pmDone = pmSteps.filter((_, i) => !!checks.pm?.[i]).length;
            ratio = (amDone + pmDone) / total;
        }
    } else {
        const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
        const checkAM = document.getElementById("checkAM");
        const checkPM = document.getElementById("checkPM");
        const amDone = (checkAM && checkAM.checked) || (trackerData.am && trackerData.currentDay === today);
        const pmDone = (checkPM && checkPM.checked) || (trackerData.pm && trackerData.currentDay === today);
        let count = 0;
        if (amDone) count++;
        if (pmDone) count++;
        ratio = count / 2;
    }

    const circumference = 150.8;
    const offset = circumference * (1 - ratio);

    if (ring) {
        ring.style.strokeDasharray = `${circumference}`;
        ring.style.strokeDashoffset = `${offset}`;
        if (ratio >= 1) {
            ring.classList.add("ring-celebrate");
        } else {
            ring.classList.remove("ring-celebrate");
        }
    }

    if (pctEl) {
        pctEl.textContent = `${Math.round(ratio * 100)}%`;
    }
}
window.updateStreakAdherenceRing = updateStreakAdherenceRing;

function handleRoutineCheck(type) {
    const data = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
    const today = getTodayKey();
    const yesterday = getYesterdayKey();

    if (!data.streak) data.streak = 0;
    if (!data.currentDay || data.currentDay !== today) {
        data.currentDay = today;
        data.am = false;
        data.pm = false;
    }

    const checkAM = document.getElementById("checkAM");
    const checkPM = document.getElementById("checkPM");
    const streakEl = document.getElementById("streakCount");
    const statusMsg = document.getElementById("trackerStatusMsg");

    if (checkAM) data.am = checkAM.checked;
    if (checkPM) data.pm = checkPM.checked;

    const checkedEl = type === "am" ? checkAM : checkPM;
    if (checkedEl && checkedEl.checked) {
        triggerParticleBurst(checkedEl);
    }

    if (data.am && data.pm && data.lastDate !== today) {
        data.streak = data.lastDate === yesterday ? data.streak + 1 : 1;
        data.lastDate = today;
        if (statusMsg) statusMsg.textContent = "🎉 Streak maintained! Consistent habits yield lasting results.";
    } else if (!data.am || !data.pm) {
        if (statusMsg) statusMsg.textContent = "";
    }

    if (streakEl) {
        streakEl.textContent = data.streak;
        streakEl.classList.remove("bounce-up");
        void streakEl.offsetWidth;
        streakEl.classList.add("bounce-up");
    }

    localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(data));
    syncStreakToCloud(data);
    updateStreakAdherenceRing();
    if (typeof updateLifestyleInsight === "function") updateLifestyleInsight();
    if (typeof updateOverviewTelemetry === "function") updateOverviewTelemetry();
}
window.handleRoutineCheck = handleRoutineCheck;

// ==========================================
// PUSH & ROUTINE NOTIFICATION SYSTEM
// ==========================================

function setupNotificationUI() {
    const btn = document.getElementById("pushNotificationBtn");
    const statusBadge = document.getElementById("notificationStatus");
    if (!btn || !statusBadge) return;

    if (!("Notification" in window)) {
        statusBadge.textContent = "Unsupported";
        statusBadge.className = "notification-status-badge status-blocked";
        btn.textContent = "Notifications Unsupported";
        btn.disabled = true;
        return;
    }

    const permission = Notification.permission;
    if (permission === "granted") {
        statusBadge.textContent = "Enabled";
        statusBadge.className = "notification-status-badge status-enabled";
        btn.textContent = "🔔 Reminders Active";
        btn.classList.add("active");
        btn.disabled = false;
        scheduleLocalRoutineReminders();
    } else if (permission === "denied") {
        statusBadge.textContent = "Blocked";
        statusBadge.className = "notification-status-badge status-blocked";
        btn.textContent = "⚠️ Permission Blocked";
        btn.classList.remove("active");
        btn.disabled = false;
    } else {
        statusBadge.textContent = "Disabled";
        statusBadge.className = "notification-status-badge status-disabled";
        btn.textContent = "Enable Reminders";
        btn.classList.remove("active");
        btn.disabled = false;
    }
}
window.setupNotificationUI = setupNotificationUI;

async function requestNotificationPermission() {
    if (!("Notification" in window)) {
        showToast("Web Notifications are not supported in this browser.", "warning");
        return false;
    }

    if (Notification.permission === "denied") {
        showToast("Notifications are blocked in your browser settings. Please enable them to get reminders.", "warning");
        setupNotificationUI();
        return false;
    }

    try {
        const permission = await Notification.requestPermission();
        setupNotificationUI();

        if (permission === "granted") {
            showToast("✅ Reminders enabled! You'll receive AM (8:00 AM) & PM (9:00 PM) alerts.", "success");
            if ("serviceWorker" in navigator) {
                try {
                    const reg = await navigator.serviceWorker.ready;
                    console.log("Service Worker ready for push notifications:", reg);
                } catch (swErr) {
                    console.warn("SW ready check failed:", swErr);
                }
            }
            scheduleLocalRoutineReminders();
            return true;
        } else {
            showToast("Notification permission was not granted.", "info");
            return false;
        }
    } catch (err) {
        console.error("Error requesting notification permission:", err);
        return false;
    }
}
window.requestNotificationPermission = requestNotificationPermission;

async function triggerLocalNotification(title, body) {
    if (!("Notification" in window)) {
        showToast(`${title}: ${body}`, "info");
        return;
    }

    if (Notification.permission !== "granted") {
        const granted = await requestNotificationPermission();
        if (!granted) return;
    }

    const notifOptions = {
        body: body || "Take a minute to complete your skincare routine step!",
        icon: "/favicon.svg",
        badge: "/favicon.svg",
        vibrate: [100, 50, 100],
        data: {
            url: "/index.html#routineTracker",
            timestamp: Date.now()
        }
    };

    let delivered = false;

    // Check if Service Worker registration is active
    if ("serviceWorker" in navigator) {
        try {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg && "showNotification" in reg) {
                await reg.showNotification(title, notifOptions);
                delivered = true;
            }
        } catch (swErr) {
            console.warn("Service Worker showNotification failed, trying fallback:", swErr);
        }
    }

    // Fallback to new Notification()
    if (!delivered) {
        try {
            new Notification(title, {
                body: notifOptions.body,
                icon: notifOptions.icon
            });
            delivered = true;
        } catch (e) {
            console.warn("new Notification() fallback failed:", e);
            showToast(`${title}: ${notifOptions.body}`, "info");
        }
    }
}
window.triggerLocalNotification = triggerLocalNotification;

async function testNotification() {
    if (!("Notification" in window)) {
        showToast("Web Notifications are not supported in this browser.", "warning");
        return;
    }

    if (Notification.permission !== "granted") {
        const granted = await requestNotificationPermission();
        if (!granted) return;
    }

    await triggerLocalNotification(
        "✨ Time for your Skincare Routine!",
        "Keep up your glow! Take a minute to complete your AM or PM routine."
    );
    showToast("🔔 Test notification sent!", "success");
}
window.testNotification = testNotification;

function scheduleLocalRoutineReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    if (window._reminderInterval) return;

    function checkSchedule() {
        if (Notification.permission !== "granted") return;
        const now = new Date();
        const hour = now.getHours();
        const todayStr = getTodayKey();

        // 8:00 AM check
        if (hour === 8 && localStorage.getItem("last_am_reminder") !== todayStr) {
            const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
            if (!trackerData.am) {
                triggerLocalNotification("☀️ Morning Skincare Routine", "Good morning! It's 8:00 AM — time to cleanse, hydrate, and apply SPF.");
                localStorage.setItem("last_am_reminder", todayStr);
            }
        }

        // 9:00 PM check
        if (hour === 21 && localStorage.getItem("last_pm_reminder") !== todayStr) {
            const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
            if (!trackerData.pm) {
                triggerLocalNotification("🌙 Evening Skincare Routine", "Good evening! It's 9:00 PM — time to double-cleanse and repair your skin barrier.");
                localStorage.setItem("last_pm_reminder", todayStr);
            }
        }
    }

    checkSchedule();
    window._reminderInterval = setInterval(checkSchedule, 60000);
}

function initImageComparison() {
    if (typeof initSkinJourneySlider === "function") initSkinJourneySlider();
}
window.initImageComparison = initImageComparison;

window.addEventListener("DOMContentLoaded", () => {
    initOrganicWebGL();
    if (typeof initImageComparison === "function") {
        initImageComparison();
    }
    loadRoutineTracker();
    updateAuthUI();
    setupNotificationUI();

    // Silent backend wake-up ping (Render cold start mitigation)
    if (typeof API_BASE_URL === "string" && API_BASE_URL) {
        fetch(`${API_BASE_URL}/api/health`)
            .then((res) => {
                if (res.ok) {
                    const greetingEl = document.getElementById("topbarUserGreeting");
                    if (greetingEl) greetingEl.dataset.backendAwake = "true";
                }
            })
            .catch(() => {});
    }

    const scanInciBtn = document.getElementById("scanInciBtn");
    if (scanInciBtn && typeof analyzeInciLabel === "function") {
        scanInciBtn.addEventListener("click", analyzeInciLabel);
    }

    const skinForm = document.getElementById("skinForm");
    if (skinForm) {
        skinForm.addEventListener("submit", handleAnalyze);
    }

    const pushBtn = document.getElementById("pushNotificationBtn");
    if (pushBtn) {
        pushBtn.addEventListener("click", (e) => {
            e.preventDefault();
            if (Notification.permission === "granted") {
                showToast("Notifications are already enabled for AM & PM routines.", "info");
            } else {
                requestNotificationPermission();
            }
        });
    }

    const testBtn = document.getElementById("testNotificationBtn");
    if (testBtn) {
        testBtn.addEventListener("click", (e) => {
            e.preventDefault();
            testNotification();
        });
    }

    const authBtn = document.getElementById("authModalBtn");
    if (authBtn) {
        authBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openAuthModal();
        });
    }

    const openSettingsBtn = document.getElementById("openSettingsBtn");
    if (openSettingsBtn) {
        openSettingsBtn.addEventListener("click", (e) => {
            e.preventDefault();
            openSettingsModal();
        });
    }

    const authToggleLink = document.getElementById("authToggleLink");
    if (authToggleLink) {
        authToggleLink.addEventListener("click", (e) => {
            e.preventDefault();
            toggleAuthMode(e);
        });
    }

    // Modal background click to close
    const authModal = document.getElementById("authModal");
    if (authModal) {
        authModal.addEventListener("click", (e) => {
            if (e.target === authModal) {
                closeAuthModal();
            }
        });
    }

    const authForm = document.getElementById("authForm");
    if (authForm) {
        authForm.addEventListener("submit", handleAuthSubmit);
    }

    // Initialize Google Sign-In if GIS client is loaded
    initGoogleSignIn();

    const settingsModal = document.getElementById("settingsModal");
    if (settingsModal) {
        settingsModal.addEventListener("click", (e) => {
            if (e.target === settingsModal) {
                closeSettingsModal();
            }
        });
    }

    const changePasswordForm = document.getElementById("changePasswordForm");
    if (changePasswordForm) {
        changePasswordForm.addEventListener("submit", handleChangePassword);
    }

    const downloadDataBtn = document.getElementById("downloadDataBtn");
    if (downloadDataBtn) {
        downloadDataBtn.addEventListener("click", (e) => {
            e.preventDefault();
            handleExportData();
        });
    }

    const wipePhotosBtn = document.getElementById("wipePhotosBtn");
    if (wipePhotosBtn) {
        wipePhotosBtn.addEventListener("click", (e) => {
            e.preventDefault();
            handleWipeProgressPhotos();
        });
    }

    const deleteAccountBtn = document.getElementById("deleteAccountBtn");
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener("click", (e) => {
            e.preventDefault();
            handleDeleteAccount();
        });
    }

    // Escape key listener to close modal
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeAuthModal();
            closeSettingsModal();
        }
    });

    // Check remote cloud profile & streak sync on initial load if logged in
    const token = getAuthToken();
    if (token) {
        hydrateUserDataFromCloud();
    }

    // Initialize live system telemetry
    updateLiveTelemetry();
    setInterval(updateLiveTelemetry, 15000);

    // Initial baseline clinical formulation if Right Console has empty step lists
    const amStepsList = document.getElementById("amStepsList");
    if (amStepsList && !amStepsList.children.length) {
        renderRoutineResults({
            am: [
                "Gentle Balancing Cleanser",
                "Hydrating Niacinamide Serum",
                "Barrier Restorative Lotion",
                "Daily Mineral Sunscreen SPF 50"
            ],
            pm: [
                "Nourishing Pre-Cleanse Oil",
                "Gentle Hydrating Cleanser",
                "Restorative Ceramide Night Cream",
                "Overnight Calming Treatment"
            ]
        }, null, false, false);
    }
    renderRoutineHistoryPanel();
    updateHeroTelemetryStatus();
    updateOverviewTelemetry();
    if (typeof fetchSkinInsights === "function") {
        fetchSkinInsights(false);
    }

    // Wire Export Dermatologist Summary button & Topbar Export CTA
    const exportBtn = document.getElementById("exportSummaryBtn");
    if (exportBtn) {
        exportBtn.addEventListener("click", exportDermatologistSummary);
    }
    const topbarExportBtn = document.getElementById("topbarExportBtn");
    if (topbarExportBtn) {
        topbarExportBtn.addEventListener("click", () => {
            if (typeof exportDermatologistSummary === "function") {
                exportDermatologistSummary();
            } else {
                window.print();
            }
        });
    }

    // Ensure generateBtn triggers handleAnalyze when clicked directly
    const genBtn = document.getElementById("generateBtn");
    if (genBtn) {
        genBtn.addEventListener("click", (e) => {
            const form = genBtn.closest("form");
            if (!form) {
                handleAnalyze(e);
            }
        });
    }

    // Always update clinical report before print dialog displays
    window.addEventListener("beforeprint", buildClinicalReportHTML);

    // Initialize 5 User-Centric Skincare Features
    if (typeof initClimateWidget === "function") initClimateWidget();
    if (typeof initConflictChecker === "function") initConflictChecker();
    if (typeof initSkinJourneySlider === "function") initSkinJourneySlider();
    if (typeof initVanityTracker === "function") initVanityTracker();
    if (typeof initLifestyleLogger === "function") initLifestyleLogger();
    if (typeof initSafetyGate === "function") initSafetyGate();

    // Initialize Tactile Skincare Experience (Requirements 1, 2, 3)
    if (typeof updateConsultationProgress === "function") updateConsultationProgress();
    if (typeof updateStreakAdherenceRing === "function") updateStreakAdherenceRing();

    // Tactile Active Pulse Micro-Interaction (liquid ripples disabled for clean clinical UX)
    document.addEventListener("click", function (e) {
        const target = e.target.closest(".selectable-tile, .tech-pill, .concern-pill, .primary-btn, .action-btn, .flip-card-toggle-btn");
        if (!target) return;

        target.classList.remove("pulse-click");
        void target.offsetWidth;
        target.classList.add("pulse-click");
    });

    // Initialize Motion Interactions
    initMotionInteractions();
});

// ==========================================================================
// MOTION INTERACTIONS (Magnetic Spring, Bento Spotlight Border Glow)
// ==========================================================================

let motionInteractionsInitialized = false;

function initMotionInteractions() {
    if (motionInteractionsInitialized) return;
    motionInteractionsInitialized = true;

    // 1. Magnetic spring on #generateBtn, #detectClimateBtn, .adopt-regimen-btn
    const magneticSelector = "#generateBtn, #detectClimateBtn, .adopt-regimen-btn";

    function resetMagnetic(btn) {
        if (!btn) return;
        btn._isMagneticActive = false;
        btn.style.transition = "transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)";
        btn.style.transform = "translate(0px, 0px)";
    }

    document.addEventListener("pointermove", function (e) {
        const buttons = document.querySelectorAll(magneticSelector);
        buttons.forEach((btn) => {
            const rect = btn.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const deltaX = e.clientX - centerX;
            const deltaY = e.clientY - centerY;

            // Distance to button's outer boundary (0 if inside)
            const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
            const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
            const distToBox = Math.hypot(dx, dy);
            const distToCenter = Math.hypot(deltaX, deltaY);

            // Within 50px of button
            if (distToBox <= 50 || distToCenter <= 50) {
                btn._isMagneticActive = true;
                btn.style.transition = "transform 0.1s ease-out";
                btn.style.transform = `translate(${deltaX * 0.25}px, ${deltaY * 0.25}px)`;
            } else if (btn._isMagneticActive) {
                resetMagnetic(btn);
            }
        });
    });

    document.addEventListener("pointerleave", function (e) {
        const btn = e.target && e.target.closest ? e.target.closest(magneticSelector) : null;
        if (btn) {
            resetMagnetic(btn);
        }
    }, true);

    document.addEventListener("pointerout", function (e) {
        const btn = e.target && e.target.closest ? e.target.closest(magneticSelector) : null;
        if (btn && (!e.relatedTarget || !btn.contains(e.relatedTarget))) {
            resetMagnetic(btn);
        }
    });

    // Direct element listeners for testing & edge events
    document.querySelectorAll(magneticSelector).forEach((btn) => {
        btn.addEventListener("pointerleave", () => resetMagnetic(btn));
        btn.addEventListener("mouseleave", () => resetMagnetic(btn));
    });

    // 2. Bento Spotlight Border Glow on .bento-nav-grid
    const bentoGrid = document.querySelector(".bento-nav-grid");
    if (bentoGrid) {
        bentoGrid.addEventListener("pointermove", function (e) {
            const card = e.target && e.target.closest ? e.target.closest(".bento-nav-card") : null;
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const mx = `${(e.clientX - rect.left).toFixed(1)}px`;
            const my = `${(e.clientY - rect.top).toFixed(1)}px`;
            card.style.setProperty("--mx", mx);
            card.style.setProperty("--my", my);
        });
    }
}

// Fallback initialization if script executes after DOM is already loaded
if (typeof document !== "undefined" && document.readyState !== "loading") {
    initMotionInteractions();
    initSafetyGate();
    initOrganicWebGL();
}

// ==========================================================================
// CLINICAL SAFETY & CONTRAINDICATION SAFETY GATE
// ==========================================================================

let safetyGateInitialized = false;

function initSafetyGate() {
    if (safetyGateInitialized) return;
    safetyGateInitialized = true;

    // Delegated click handler for .allergy-chip
    document.addEventListener("click", function (e) {
        const chip = e.target && e.target.closest ? e.target.closest(".allergy-chip") : null;
        if (!chip) return;
        e.preventDefault();
        chip.classList.toggle("active");
        if (typeof updateHeroTelemetryStatus === "function") {
            updateHeroTelemetryStatus();
        }
        if (typeof updateOverviewTelemetry === "function") {
            updateOverviewTelemetry();
        }
    });

    // Pregnancy Safe toggle active class handling
    const pregToggle = document.getElementById("pregnancySafeToggle");
    if (pregToggle) {
        pregToggle.addEventListener("change", function () {
            const pill = pregToggle.closest(".safety-toggle-pill");
            if (pill) {
                pill.classList.toggle("active", pregToggle.checked);
            }
            if (typeof updateHeroTelemetryStatus === "function") {
                updateHeroTelemetryStatus();
            }
            if (typeof updateOverviewTelemetry === "function") {
                updateOverviewTelemetry();
            }
        });
    }
}

// ==========================================================================
// ORGANIC CELLULAR FLUID WEBGL BACKGROUND (DISABLED IN 2026 CLINICAL UX)
// ==========================================================================

let organicWebGLInitialized = false;

function initOrganicWebGL() {
    if (organicWebGLInitialized) return;
    organicWebGLInitialized = true;
    const canvas = document.getElementById("organicWebglCanvas");
    if (canvas) {
        canvas.style.display = "none";
    }
    return;
}

window.initOrganicWebGL = initOrganicWebGL;

// ==========================================================================
// MULTI-VIEW APP ARCHITECTURE (HERO HOMEPAGE & SEPARATE FEATURE VIEWS)
// ==========================================================================

function switchAppView(viewName) {
    if (!viewName) return;

    const baseName = viewName.replace(/^view-/, '');
    const targetId = `view-${baseName}`;
    const targetSection = document.getElementById(targetId);
    if (!targetSection) {
        console.warn(`Target view #${targetId} not found.`);
        return;
    }

    const applyViewSwitch = () => {
        // 1. Toggle .active-view on all .app-view containers
        const allViews = document.querySelectorAll('.app-view');
        allViews.forEach(view => {
            view.classList.remove('active-view');
        });
        targetSection.classList.add('active-view');

        // Staggered Entrance Choreography (40ms increments on direct child cards/blocks)
        const staggerTargets = targetSection.querySelectorAll(':scope > *, :scope > .bento-nav-grid > .bento-nav-card');
        staggerTargets.forEach((child, idx) => {
            child.classList.remove('stagger-enter');
            void child.offsetWidth;
            child.style.animationDelay = `${idx * 40}ms`;
            child.classList.add('stagger-enter');
        });

        // 2. Update .active state on all navigation buttons inside .rail-nav / #appViewNav
        const navBtns = document.querySelectorAll('.rail-nav button[data-target], #appViewNav button[data-target], .app-view-nav [data-target]');
        navBtns.forEach(btn => {
            const btnTarget = btn.getAttribute('data-target')?.replace(/^view-/, '');
            if (btnTarget === baseName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // 3. Refresh & animate overview diagnostics when returning to home
        if (baseName === 'home' && typeof updateOverviewTelemetry === 'function') {
            updateOverviewTelemetry();
        }
        if (baseName === 'home' && typeof updateHeroTelemetryStatus === 'function') {
            updateHeroTelemetryStatus();
        }

        // 4. Scroll to top smoothly
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Trigger resize event for canvas / image slider refits
        window.dispatchEvent(new Event('resize'));
    };

    if (typeof document.startViewTransition === 'function') {
        const vt = document.startViewTransition(() => {
            applyViewSwitch();
        });
        if (vt && vt.ready) vt.ready.catch(() => {});
        if (vt && vt.finished) vt.finished.catch(() => {});
    } else {
        applyViewSwitch();
    }
}
window.switchAppView = switchAppView;

// Bind click events for all [data-target] view triggers (skipping .tech-pill-group wrappers)
document.addEventListener('click', function(e) {
    const trigger = e.target && e.target.closest ? e.target.closest('[data-target]:not(.tech-pill-group)') : null;
    if (!trigger) return;

    const target = trigger.getAttribute('data-target');
    if (target) {
        const baseName = target.replace(/^view-/, '');
        if (document.getElementById(`view-${baseName}`)) {
            e.preventDefault();
            switchAppView(baseName);
        }
    }
});

// ==========================================================================
// LIVE HERO TELEMETRY SYNC & 1-CLICK PRESENTATION DEMO PROFILE
// ==========================================================================

function updateHeroTelemetryStatus() {
    const exposomeStatus = document.getElementById("heroExposomeStatus");
    const exposomeMeta = document.getElementById("heroExposomeMeta");
    const safetyStatus = document.getElementById("heroSafetyStatus");
    const safetyMeta = document.getElementById("heroSafetyMeta");
    const regimenStatus = document.getElementById("heroRegimenStatus");
    const regimenMeta = document.getElementById("heroRegimenMeta");

    // 1. Exposome Telemetry
    if (exposomeStatus) {
        if (currentClimateData && currentClimateData.uv !== undefined) {
            const uv = Number(currentClimateData.uv);
            const uvLevel = uv < 3 ? "Low" : (uv < 6 ? "Moderate" : "High");
            exposomeStatus.textContent = `UV Index: ${uv} (${uvLevel})`;
            exposomeStatus.className = `pillar-status ${uv >= 6 ? "status-high" : (uv >= 3 ? "status-warning" : "status-active")}`;
            if (exposomeMeta) {
                exposomeMeta.textContent = `${currentClimateData.temp}°C • ${currentClimateData.humidity}% Humidity`;
            }
        } else {
            exposomeStatus.textContent = "Active";
            exposomeStatus.className = "pillar-status status-active";
            if (exposomeMeta) exposomeMeta.textContent = "Real-Time UV & Humidity Sync";
        }
    }

    // 2. Contraindication Safety Gate
    const isPregSafe = !!document.getElementById("pregnancySafeToggle")?.checked;
    const activeAllergies = Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);
    if (safetyStatus) {
        if (isPregSafe) {
            safetyStatus.textContent = "Pregnancy Safe: Active";
            safetyStatus.className = "pillar-status status-active";
            if (safetyMeta) {
                safetyMeta.textContent = activeAllergies.length > 0
                    ? `Pregnancy Safe + ${activeAllergies.length} Allergen Filter(s)`
                    : "Retinoids & High-Dose BHA Blocked";
            }
        } else if (activeAllergies.length > 0) {
            safetyStatus.textContent = `${activeAllergies.length} Filter(s) Active`;
            safetyStatus.className = "pillar-status status-protected";
            if (safetyMeta) {
                safetyMeta.textContent = `Screening: ${activeAllergies.join(", ")}`;
            }
        } else {
            safetyStatus.textContent = "Protected";
            safetyStatus.className = "pillar-status status-protected";
            if (safetyMeta) safetyMeta.textContent = "Pregnancy & Allergen Filtering";
        }
    }

    // 3. Regimen Protocol
    if (regimenStatus) {
        const adoptedRaw = localStorage.getItem(ADOPTED_REGIMEN_KEY);
        const historyCount = getRoutineHistory().length;
        if (adoptedRaw) {
            regimenStatus.textContent = "Regimen Adopted";
            regimenStatus.className = "pillar-status status-active";
            if (regimenMeta) regimenMeta.textContent = `${historyCount} Snapshot(s) Archived • AM/PM Guarded`;
        } else if (lastGeneratedRoutine) {
            const amCount = (lastGeneratedRoutine.am || []).length;
            const pmCount = (lastGeneratedRoutine.pm || []).length;
            regimenStatus.textContent = "Ready";
            regimenStatus.className = "pillar-status status-ready";
            if (regimenMeta) regimenMeta.textContent = `${amCount} AM / ${pmCount} PM Steps Active`;
        }
    }
}
window.updateHeroTelemetryStatus = updateHeroTelemetryStatus;

function loadSampleClinicalProfile() {
    const daysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString().split("T")[0];

    // 1. Populate sample Vanity Shelf products
    const sampleVanity = [
        {
            id: "demo-vanity-1",
            name: "La Roche-Posay Cicaplast Baume B5+",
            category: "Moisturizer",
            paoMonths: 6,
            dateOpened: daysAgo(24)
        },
        {
            id: "demo-vanity-2",
            name: "The Ordinary Niacinamide 10% + Zinc 1%",
            category: "Serum",
            paoMonths: 12,
            dateOpened: daysAgo(45)
        },
        {
            id: "demo-vanity-3",
            name: "CeraVe Hydrating Facial Cleanser",
            category: "Cleanser",
            paoMonths: 12,
            dateOpened: daysAgo(62)
        },
        {
            id: "demo-vanity-4",
            name: "EltaMD UV Clear Broad-Spectrum SPF 46",
            category: "SPF",
            paoMonths: 6,
            dateOpened: daysAgo(172)
        }
    ];
    saveVanityItems(sampleVanity);

    // 2. Populate 3-day lifestyle log
    const d0 = daysAgo(0);
    const d1 = daysAgo(1);
    const d2 = daysAgo(2);
    const sampleLogs = {
        [d2]: { sleep: "< 6 hrs", stress: "High", dietTriggers: ["Dairy"], skinFeel: "Active Breakout", savedAt: d2 },
        [d1]: { sleep: "6–8 hrs", stress: "Moderate", dietTriggers: ["None"], skinFeel: "Dry / Flaky", savedAt: d1 },
        [d0]: { sleep: "8+ hrs", stress: "Low", dietTriggers: ["None"], skinFeel: "Calm", savedAt: d0 }
    };
    saveLifestyleLogs(sampleLogs);
    if (typeof loadLifestyleTodayCheckin === "function") loadLifestyleTodayCheckin();
    if (typeof updateLifestyleInsight === "function") updateLifestyleInsight();

    // 3. Populate sample conflict analysis
    const activeASelect = document.getElementById("activeA");
    const activeBSelect = document.getElementById("activeB");
    if (activeASelect && activeBSelect) {
        activeASelect.value = "retinol";
        activeBSelect.value = "aha_bha";
        if (typeof handleConflictActiveChange === "function") {
            handleConflictActiveChange();
        } else if (typeof checkIngredientCompatibility === "function") {
            checkIngredientCompatibility();
        }
    }

    // 4. Bind demo owned products & save sample snapshot
    saveBoundProducts({
        "am-0": "demo-vanity-3",
        "am-1": "demo-vanity-2",
        "am-2": "demo-vanity-1",
        "am-3": "demo-vanity-4"
    });

    const sampleRoutine = {
        am: [
            "Gentle Hydrating Barrier Cleanser",
            "10% Niacinamide + Zinc Sebum Balancing Serum",
            "Panthenol & Madecassoside Barrier Balm",
            "Broad-Spectrum Zinc Mineral Sunscreen SPF 46+"
        ],
        pm: [
            "Squalane Lipid Melting Pre-Cleanse",
            "Gentle Hydrating Barrier Cleanser",
            "10% Azelaic Acid Calm Serum",
            "Ceramide & Cica Deep Recovery Cream"
        ]
    };
    const sampleSnapshot = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        skinType: "combination",
        concerns: "barrier repair",
        safetyFiltered: true,
        routine: sampleRoutine
    };
    saveRoutineHistory([sampleSnapshot, ...getRoutineHistory().filter(s => s.date !== sampleSnapshot.date)]);

    renderVanityShelf();
    renderRoutineResults(sampleRoutine, { pregnancySafe: false, allergies: ["fragrance"] }, false, false);
    if (typeof triggerCloudSync === "function") triggerCloudSync();
    updateHeroTelemetryStatus();
    updateOverviewTelemetry();
    if (typeof fetchSkinInsights === "function") fetchSkinInsights(true);
    showToast("Sample clinical profile loaded across Vanity, Logs, Lab & Regimen!", "success");
}
window.loadSampleClinicalProfile = loadSampleClinicalProfile;

/**
 * Clears local demo/sample clinical records and refreshes dashboard telemetry.
 */
function resetDemoProfile() {
    const demoKeys = [
        "skincare_vanity_items",
        "skincare_lifestyle_logs",
        "skincare_daily_logs",
        "skincare_bound_products",
        "skincare_routine_history"
    ];
    demoKeys.forEach((key) => localStorage.removeItem(key));

    if (typeof renderVanityShelf === "function") {
        renderVanityShelf();
    }
    if (typeof renderLifestyleHistory === "function") {
        renderLifestyleHistory();
    }
    if (typeof renderRoutineHistoryPanel === "function") {
        renderRoutineHistoryPanel();
    }
    if (typeof renderRoutineResults === "function") {
        renderRoutineResults({
            am: [
                "Gentle Balancing Cleanser",
                "Hydrating Niacinamide Serum",
                "Barrier Restorative Lotion",
                "Daily Mineral Sunscreen SPF 50"
            ],
            pm: [
                "Nourishing Pre-Cleanse Oil",
                "Gentle Hydrating Cleanser",
                "Restorative Ceramide Night Cream",
                "Overnight Calming Treatment"
            ]
        }, null, false, false);
    }
    if (typeof renderAdoptedTrackerUI === "function") {
        renderAdoptedTrackerUI();
    }
    if (typeof updateStreakAdherenceRing === "function") {
        updateStreakAdherenceRing();
    }
    if (typeof updateHeroTelemetryStatus === "function") {
        updateHeroTelemetryStatus();
    }
    if (typeof updateOverviewTelemetry === "function") {
        updateOverviewTelemetry();
    }
    if (typeof fetchSkinInsights === "function") {
        fetchSkinInsights(true);
    }
    if (typeof showToast === "function") {
        showToast("Demo records cleared. Workspace reset to baseline.", "info");
    }
}
window.resetDemoProfile = resetDemoProfile;

const INCI_CLINICAL_RULES = [
    {
        id: "pregnancy",
        title: "Pregnancy / Nursing Contraindications",
        badgeLabel: "Pregnancy Risk",
        severityClass: "inci-badge-danger",
        triggers: [
            { pattern: /\bretinol\b/i, label: "Retinol", reason: "Vitamin A derivative; avoid during pregnancy/nursing." },
            { pattern: /\bretinal\b/i, label: "Retinal", reason: "Retinoid aldehyde; contraindicated in pregnancy." },
            { pattern: /\btretinoin\b/i, label: "Tretinoin", reason: "Prescription retinoid; avoid during pregnancy/nursing." },
            { pattern: /\badapalene\b/i, label: "Adapalene", reason: "Synthetic retinoid; avoid during pregnancy/nursing." },
            { pattern: /\btazarotene\b/i, label: "Tazarotene", reason: "Teratogenic retinoid; strictly avoid in pregnancy." },
            { pattern: /\bhydroquinone\b/i, label: "Hydroquinone", reason: "High systemic absorption depigmenting agent; avoid in pregnancy." },
            { pattern: /\bsalicylic\s*acid\b/i, label: "Salicylic Acid", reason: "BHA >2% leave-on/peels contraindicated in pregnancy; verify percentage." },
            { pattern: /\barbutin\b/i, label: "Arbutin", reason: "Hydroquinone glycoside precursor; caution advised during pregnancy." }
        ]
    },
    {
        id: "comedogenic",
        title: "High-Comedogenic / Pore-Clogging Triggers",
        badgeLabel: "Comedogenic",
        severityClass: "inci-badge-warning",
        triggers: [
            { pattern: /\bisopropyl\s*myristate\b/i, label: "Isopropyl Myristate", reason: "High comedogenicity (5/5); frequent congested-pore trigger." },
            { pattern: /\bcoconut\s*oil\b/i, label: "Coconut Oil", reason: "Strongly comedogenic lipid (4/5) for acne-prone facial skin." },
            { pattern: /\bcocos\s*nucifera\b/i, label: "Cocos Nucifera", reason: "INCI name for Coconut Oil; may occlude acne-prone follicles." },
            { pattern: /\bcocoa\s*butter\b/i, label: "Cocoa Butter", reason: "Heavy occlusive butter (4/5) linked to closed comedones." },
            { pattern: /\blanolin\b/i, label: "Lanolin", reason: "Waxy emollient that can trigger breakouts or wool-alcohol sensitivity." },
            { pattern: /\balgae\s*extract\b/i, label: "Algae Extract", reason: "Can score high on comedogenic irritation scales in reactive skin." },
            { pattern: /\bethylhexyl\s*palmitate\b/i, label: "Ethylhexyl Palmitate", reason: "Fatty ester (4/5 comedogenicity) that can congest pores." }
        ]
    },
    {
        id: "malassezia",
        title: "Fungal-Acne (Malassezia) Triggers",
        badgeLabel: "Malassezia Trigger",
        severityClass: "inci-badge-amber",
        triggers: [
            { pattern: /\bpolysorbate\s*20\b/i, label: "Polysorbate 20", reason: "Lauric acid ester surfactant capable of feeding Malassezia yeast." },
            { pattern: /\bpolysorbate\s*60\b/i, label: "Polysorbate 60", reason: "Stearate ester emulsifier implicated in fungal folliculitis flares." },
            { pattern: /\bpolysorbate\s*80\b/i, label: "Polysorbate 80", reason: "Oleate ester emulsifier that metabolizes into Malassezia fuel." },
            { pattern: /\blauric\s*acid\b/i, label: "Lauric Acid", reason: "C12 fatty acid chain (C11–C24 range) utilized by Malassezia." },
            { pattern: /\bmyristic\s*acid\b/i, label: "Myristic Acid", reason: "C14 fatty acid trigger for fungal-acne prone barriers." },
            { pattern: /\bstearic\s*acid\b/i, label: "Stearic Acid", reason: "C18 fatty acid implicated in Malassezia proliferation." },
            { pattern: /\bgalactomyces\b/i, label: "Galactomyces", reason: "Ferment filtrate commonly triggering Malassezia folliculitis." }
        ]
    },
    {
        id: "irritants",
        title: "Common Irritants & Allergens",
        badgeLabel: "Irritant / Allergen",
        severityClass: "inci-badge-indigo",
        triggers: [
            { pattern: /\bfragrance\b/i, label: "Fragrance", reason: "Sensitizing scent mix linked to contact dermatitis." },
            { pattern: /\bparfum\b/i, label: "Parfum", reason: "Unlisted fragrance allergens; risk for sensitive/eczema skin." },
            { pattern: /\bdenatured\s*alcohol\b/i, label: "Denatured Alcohol", reason: "Volatile solvent that accelerates barrier lipid dehydration." },
            { pattern: /\balcohol\s*denat\.?\b/i, label: "Alcohol Denat", reason: "Drying volatile alcohol that weakens compromised barriers." },
            { pattern: /\bessential\s*oils?\b/i, label: "Essential Oil", reason: "Concentrated botanical aromatics with high contact-allergy risk." },
            { pattern: /\blinalool\b/i, label: "Linalool", reason: "Oxidizable fragrance terpene allergen regulated in cosmetics." },
            { pattern: /\blimonene\b/i, label: "Limonene", reason: "Citrus terpene allergen capable of stinging sensitized skin." }
        ]
    }
];

function pasteSampleInciLabel() {
    const inputEl = document.getElementById("inciInputArea");
    if (!inputEl) return;
    inputEl.value = "Aqua, Glycerin, Niacinamide, Butylene Glycol, Isopropyl Myristate, Polysorbate 20, Retinol, Salicylic Acid, Galactomyces Ferment Filtrate, Alcohol Denat, Parfum, Linalool, Limonene";
    analyzeInciLabel();
}
window.pasteSampleInciLabel = pasteSampleInciLabel;

function escapeInciHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function analyzeInciLabel() {
    const inputEl = document.getElementById("inciInputArea");
    const resultsEl = document.getElementById("inciScanResults");
    if (!inputEl || !resultsEl) return;

    const rawText = inputEl.value.trim();
    if (!rawText) {
        resultsEl.classList.remove("hidden");
        resultsEl.innerHTML = `<div class="inci-empty-notice">Please paste a comma- or semicolon-separated INCI ingredient list to scan.</div>`;
        return;
    }

    const tokens = rawText
        .split(/[,;\n]+/)
        .map((t) => t.trim())
        .filter(Boolean);

    const categoryReports = INCI_CLINICAL_RULES.map((category) => {
        const hits = [];
        tokens.forEach((token) => {
            category.triggers.forEach((trigger) => {
                if (trigger.pattern.test(token) && !hits.some((h) => h.label === trigger.label && h.token.toLowerCase() === token.toLowerCase())) {
                    hits.push({
                        token,
                        label: trigger.label,
                        reason: trigger.reason
                    });
                }
            });
        });
        return { ...category, hits };
    });

    const totalFlags = categoryReports.reduce((sum, cat) => sum + cat.hits.length, 0);

    const summaryHtml = totalFlags === 0
        ? `<div class="inci-summary-banner inci-summary-safe">
                <span class="inci-badge inci-badge-safe">Safe / Clear</span>
                <div>
                    <strong>No High-Risk Clinical Triggers Flagged</strong>
                    <p>Scanned <span class="mono-metric">${tokens.length}</span> ingredients across all 4 dermatological safety categories.</p>
                </div>
           </div>`
        : `<div class="inci-summary-banner inci-summary-flagged">
                <span class="inci-badge inci-badge-danger">${totalFlags} Trigger${totalFlags === 1 ? "" : "s"} Flagged</span>
                <div>
                    <strong>Clinical Formulation Caution</strong>
                    <p>Scanned <span class="mono-metric">${tokens.length}</span> ingredients and detected flagged actives or sensitizers below.</p>
                </div>
           </div>`;

    const categoriesHtml = categoryReports.map((cat) => {
        if (cat.hits.length === 0) {
            return `
                <div class="inci-category-card inci-cat-clear">
                    <div class="inci-category-head">
                        <h4>${escapeInciHtml(cat.title)}</h4>
                        <span class="inci-badge inci-badge-safe">Safe / Clear</span>
                    </div>
                    <p class="inci-clear-note">0 flagged ingredients detected in this category.</p>
                </div>
            `;
        }

        const hitsHtml = cat.hits.map((hit) => `
            <div class="inci-hit-item">
                <div class="inci-hit-top">
                    <span class="inci-badge ${cat.severityClass}">${escapeInciHtml(cat.badgeLabel)}</span>
                    <strong>${escapeInciHtml(hit.label)}</strong>
                    <span class="inci-matched-token mono-metric">(${escapeInciHtml(hit.token)})</span>
                </div>
                <p class="inci-hit-reason">${escapeInciHtml(hit.reason)}</p>
            </div>
        `).join("");

        return `
            <div class="inci-category-card inci-cat-alert">
                <div class="inci-category-head">
                    <h4>${escapeInciHtml(cat.title)}</h4>
                    <span class="inci-badge ${cat.severityClass}">${cat.hits.length} Flagged</span>
                </div>
                <div class="inci-hits-list">${hitsHtml}</div>
            </div>
        `;
    }).join("");

    resultsEl.innerHTML = `${summaryHtml}<div class="inci-categories-grid">${categoriesHtml}</div>`;
    resultsEl.classList.remove("hidden");
}
window.analyzeInciLabel = analyzeInciLabel;

// ==========================================================================
// 2026 CLINICAL DASHBOARD DIAGNOSTICS, FACIAL HEATMAP & TELEMETRY
// ==========================================================================

const FACIAL_ZONE_DETAILS = {
    forehead: {
        label: "Forehead",
        note: "Monitor barrier hydration and UV exposure along the upper forehead."
    },
    tzone: {
        label: "T-Zone",
        note: "Active sebum & pore congestion screening enabled."
    },
    cheeks: {
        label: "Cheeks",
        note: "Elevated erythema & lipid barrier sensitivity protection."
    },
    chin: {
        label: "Chin & Jawline",
        note: "Targeted hormonal blemish & post-inflammatory dark spot defense."
    }
};

function selectFacialZone(zone) {
    const cleanZone = String(zone || "tzone");
    document.querySelectorAll("#facialHeatmapSvg .face-zone").forEach((el) => {
        el.classList.toggle("active-zone", el.getAttribute("data-zone") === cleanZone);
    });
    const readout = document.getElementById("facialZoneReadout");
    const info = FACIAL_ZONE_DETAILS[cleanZone] || FACIAL_ZONE_DETAILS.tzone;
    if (readout) {
        readout.innerHTML = `<strong>${escapeHtmlSafe(info.label)}:</strong> ${escapeHtmlSafe(info.note)}`;
    }
}
window.selectFacialZone = selectFacialZone;

function setSvgRingProgress(circleId, valueId, percent) {
    const pct = Math.max(5, Math.min(99, Math.round(percent)));
    const circle = document.getElementById(circleId);
    const valEl = document.getElementById(valueId);
    if (valEl) valEl.textContent = `${pct}%`;
    if (circle) {
        const circumference = 163.36; // 2 * PI * 26
        const offset = circumference * (1 - pct / 100);
        circle.style.strokeDasharray = `${circumference}`;
        circle.style.strokeDashoffset = `${offset.toFixed(2)}`;
    }
}

function setConcernBar(barId, valId, percent) {
    const pct = Math.max(8, Math.min(95, Math.round(percent)));
    const bar = document.getElementById(barId);
    const val = document.getElementById(valId);
    if (bar) bar.style.width = `${pct}%`;
    if (val) val.textContent = `${pct}%`;
}

function updateOverviewTelemetry() {
    // 1. Gather User State (lifestyle logs, UV climate, adherence, skinType, concern, safety)
    const skinTypeRaw = document.getElementById("skinType")?.value || "combination";
    const concernRaw = document.getElementById("primaryConcern")?.value || "dryness";
    const skinLabel = skinTypeRaw.replace(/\b\w/g, c => c.toUpperCase());
    const concernLabel = concernRaw.replace(/\b\w/g, c => c.toUpperCase());

    let sleepBonus = 0;
    let stressPenalty = 0;
    let calmBonus = 0;
    let rednessVal = 30;
    let poresVal = 40;
    let darkSpotsVal = 26;
    let oilinessVal = 36;
    let fineLinesVal = 22;

    try {
        const logs = (typeof getLifestyleLogs === "function") ? getLifestyleLogs() : {};
        const logKeys = Object.keys(logs).sort();
        const latestLog = logKeys.length > 0 ? logs[logKeys[logKeys.length - 1]] : null;
        if (latestLog) {
            if (latestLog.sleep === "8+ hrs") sleepBonus = 7;
            else if (latestLog.sleep === "< 6 hrs") { sleepBonus = -10; fineLinesVal += 12; darkSpotsVal += 6; }

            if (latestLog.stress === "Low") stressPenalty = 0;
            else if (latestLog.stress === "High") { stressPenalty = 10; rednessVal += 16; oilinessVal += 10; }

            if (latestLog.skinFeel === "Calm") calmBonus = 6;
            else if (latestLog.skinFeel === "Active Breakout") { poresVal += 18; oilinessVal += 16; rednessVal += 14; }
            else if (latestLog.skinFeel === "Dry / Flaky") { rednessVal += 10; fineLinesVal += 12; }
            else if (latestLog.skinFeel === "Oily") { oilinessVal += 20; poresVal += 14; }
        }
    } catch (e) {}

    // Skin Type & Concern Modifiers
    if (skinTypeRaw === "dry") { oilinessVal -= 16; fineLinesVal += 10; }
    else if (skinTypeRaw === "oily") { oilinessVal += 22; poresVal += 18; }
    else if (skinTypeRaw === "sensitive") { rednessVal += 22; }
    else if (skinTypeRaw === "combination") { oilinessVal += 10; poresVal += 10; }

    if (concernRaw === "acne") { poresVal += 16; oilinessVal += 12; }
    else if (concernRaw === "hyperpigmentation") { darkSpotsVal += 24; }
    else if (concernRaw === "aging") { fineLinesVal += 22; }
    else if (concernRaw === "redness") { rednessVal += 20; }
    else if (concernRaw === "dryness") { fineLinesVal += 8; rednessVal += 6; }

    let uvVal = 5;
    let humidityVal = 45;
    if (currentClimateData && currentClimateData.uv !== undefined) {
        uvVal = Number(currentClimateData.uv);
        humidityVal = Number(currentClimateData.humidity ?? 45);
        if (uvVal >= 6) { darkSpotsVal += 10; rednessVal += 8; }
    }

    let adherenceBonus = 0;
    let adherencePct = 0;
    try {
        const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
        if (trackerData.am) { adherenceBonus += 4; adherencePct += 50; }
        if (trackerData.pm) { adherenceBonus += 4; adherencePct += 50; }
        if (trackerData.streak >= 3) adherenceBonus += 4;
    } catch (e) {}

    // Compute 5 Ring Metrics
    const barrierScore = Math.max(25, Math.min(98, Math.round(78 + sleepBonus - stressPenalty + calmBonus + adherenceBonus - (humidityVal < 35 ? 6 : 0))));
    const hydrationScore = Math.max(25, Math.min(98, Math.round(74 + sleepBonus + (humidityVal >= 40 ? 4 : -8) + (skinTypeRaw === "dry" ? -10 : 0) + adherenceBonus)));
    const textureScore = Math.max(25, Math.min(98, Math.round(80 - (poresVal - 35) * 0.35 + adherenceBonus)));
    const radianceScore = Math.max(25, Math.min(98, Math.round(76 + sleepBonus - (uvVal >= 7 ? 6 : 0) - (darkSpotsVal - 25) * 0.25 + adherenceBonus)));
    const overallScore = Math.round((barrierScore + hydrationScore + textureScore + radianceScore) / 4);

    // Animate 5 Circular SVG Rings
    setSvgRingProgress("bentoReadinessRing", "ringScoreVal", overallScore);
    setSvgRingProgress("ringTextureCircle", "ringTextureVal", textureScore);
    setSvgRingProgress("ringHydrationCircle", "ringHydrationVal", hydrationScore);
    setSvgRingProgress("ringBarrierCircle", "ringBarrierVal", barrierScore);
    setSvgRingProgress("ringRadianceCircle", "ringRadianceVal", radianceScore);

    // Update 3 KPI Cards
    const kpiBarrier = document.getElementById("kpiBarrierHealth");
    const kpiUV = document.getElementById("kpiUVExposure");
    const kpiSync = document.getElementById("kpiRegimenSync");
    if (kpiBarrier) kpiBarrier.textContent = `${barrierScore}%`;
    if (kpiUV) kpiUV.textContent = currentClimateData ? `UV ${uvVal}` : "UV --";
    const boundCount = Object.keys(getBoundProducts()).length;
    if (kpiSync) {
        const amLen = lastGeneratedRoutine?.am?.length ?? 4;
        const pmLen = lastGeneratedRoutine?.pm?.length ?? 4;
        kpiSync.textContent = boundCount > 0 ? `${boundCount} Bound` : `${amLen + pmLen} Steps`;
    }

    // Animate 5 Horizontal Concern Severity Bars
    setConcernBar("barRedness", "valRedness", rednessVal);
    setConcernBar("barPores", "valPores", poresVal);
    setConcernBar("barDarkSpots", "valDarkSpots", darkSpotsVal);
    setConcernBar("barOiliness", "valOiliness", oilinessVal);
    setConcernBar("barFineLines", "valFineLines", fineLinesVal);

    // Update AI DOCTOR Card Biome Pill & Facial Heatmap Zones
    const biomePill = document.getElementById("doctorSkinBiomePill");
    if (biomePill) {
        biomePill.textContent = `${skinLabel} • ${concernLabel} Focus`;
    }
    const setZoneClass = (id, level) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove("zone-low", "zone-moderate", "zone-elevated");
        el.classList.add(level);
    };
    setZoneClass("zone-forehead", oilinessVal > 50 || fineLinesVal > 35 ? "zone-elevated" : "zone-moderate");
    setZoneClass("zone-tzone", poresVal > 50 || oilinessVal > 50 ? "zone-elevated" : "zone-moderate");
    const cheekLevel = rednessVal > 45 ? "zone-elevated" : (skinTypeRaw === "dry" ? "zone-moderate" : "zone-low");
    setZoneClass("zone-cheeks-l", cheekLevel);
    setZoneClass("zone-cheeks-r", cheekLevel);
    setZoneClass("zone-chin", concernRaw === "acne" ? "zone-elevated" : "zone-moderate");

    // Update Topbar Live Pills
    const isPregSafe = !!document.getElementById("pregnancySafeToggle")?.checked;
    const allergies = Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);
    const isProtected = isPregSafe || allergies.length > 0;
    const topbarSafety = document.getElementById("topbarSafetyPill");
    if (topbarSafety) {
        if (isPregSafe) {
            topbarSafety.textContent = "🛡️ Pregnancy Safe: Active";
            topbarSafety.classList.add("pill-protected");
        } else if (allergies.length > 0) {
            topbarSafety.textContent = `🛡️ ${allergies.length} Allergen Filter(s)`;
            topbarSafety.classList.add("pill-protected");
        } else {
            topbarSafety.textContent = "🛡️ Safety: Standard";
            topbarSafety.classList.remove("pill-protected");
        }
    }
    const topbarUV = document.getElementById("topbarUVPill");
    if (topbarUV) {
        topbarUV.textContent = currentClimateData ? `☀️ UV ${uvVal} • ${humidityVal}% RH` : "☀️ UV --";
    }

    // Update 3 Bottom AI Recommendations Cards
    const recoHydrate = document.getElementById("recoHydrateMeta");
    const recoTreat = document.getElementById("recoTreatMeta");
    const recoProtect = document.getElementById("recoProtectMeta");
    const amLen = lastGeneratedRoutine?.am?.length ?? 4;
    const pmLen = lastGeneratedRoutine?.pm?.length ?? 4;
    if (recoHydrate) {
        recoHydrate.textContent = `${amLen} AM / ${pmLen} PM steps active • ${boundCount} owned product(s) bound.`;
    }
    if (recoTreat) {
        recoTreat.textContent = isProtected
            ? `Safety gate active (${isPregSafe ? "Pregnancy Safe" : allergies.join(", ")}).`
            : `Targeted ${concernLabel.toLowerCase()} actives calibrated for ${skinLabel.toLowerCase()} skin.`;
    }
    if (recoProtect) {
        recoProtect.textContent = currentClimateData
            ? `Live UV ${uvVal} & ${humidityVal}% humidity (${currentClimateData.label || "GPS"}) synced.`
            : "Live GPS UV & exposome barrier defense ready.";
    }
}
window.updateOverviewTelemetry = updateOverviewTelemetry;

function renderClinicalAuditAccordion(routine, safetyProfile) {
    const routineOutput = document.getElementById("routineOutput");
    if (!routineOutput) return;

    const skinType = (document.getElementById("skinType")?.value || "combination").replace(/\b\w/g, c => c.toUpperCase());
    const concern = (document.getElementById("primaryConcern")?.value || "barrier repair").replace(/\b\w/g, c => c.toUpperCase());

    const isPregSafe = Boolean(safetyProfile?.pregnancySafe ?? document.getElementById("pregnancySafeToggle")?.checked);
    const allergies = Array.isArray(safetyProfile?.allergies)
        ? safetyProfile.allergies
        : Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);

    let safetySummary = "Standard active tolerance (no contraindication exclusions applied).";
    if (isPregSafe && allergies.length > 0) {
        safetySummary = `Retinoids & Hydroquinone programmatically blocked via Pregnancy Safety Gate; excluded ${allergies.join(", ")}.`;
    } else if (isPregSafe) {
        safetySummary = "Retinoids & Hydroquinone programmatically blocked via Pregnancy Safety Gate.";
    } else if (allergies.length > 0) {
        safetySummary = `Allergen filter active: strictly excluding ${allergies.join(", ")}.`;
    }

    let envSummary = "Baseline indoor formulation balance (sync GPS climate for live UV/humidity adaptation).";
    if (currentClimateData && currentClimateData.uv !== undefined) {
        const uv = Number(currentClimateData.uv);
        const hum = Number(currentClimateData.humidity ?? 45);
        const uvNote = uv >= 6 ? `High UV (${uv}) mandates mineral/hybrid SPF 50+ defense` : `Moderate/Low UV (${uv}) protection`;
        const humNote = hum < 40 ? `Low humidity (${hum}%) boosted with occlusive ceramides/squalane` : `Ambient humidity (${hum}%)`;
        envSummary = `${uvNote} • ${humNote}.`;
    }

    let auditEl = document.getElementById("clinicalAuditBox");
    if (!auditEl) {
        auditEl = document.createElement("details");
        auditEl.id = "clinicalAuditBox";
        auditEl.className = "clinical-audit-box";
        routineOutput.prepend(auditEl);
    }

    auditEl.innerHTML = `
        <summary class="clinical-audit-summary">
            <span>🧬 Clinical Formulation Rationale &amp; Safety Audit</span>
            <span class="clinical-audit-caret" aria-hidden="true">▼</span>
        </summary>
        <div class="clinical-audit-grid">
            <div class="audit-metric-item">
                <span class="audit-label">Target Skin Biome &amp; Focus</span>
                <span class="audit-value">${escapeHtmlSafe(skinType)} Skin • ${escapeHtmlSafe(concern)}</span>
            </div>
            <div class="audit-metric-item">
                <span class="audit-label">Safety Filters Enforced</span>
                <span class="audit-value">${escapeHtmlSafe(safetySummary)}</span>
            </div>
            <div class="audit-metric-item">
                <span class="audit-label">Environmental Adjustment</span>
                <span class="audit-value">${escapeHtmlSafe(envSummary)}</span>
            </div>
        </div>
    `;
}
window.renderClinicalAuditAccordion = renderClinicalAuditAccordion;

// ==========================================================================
// PHASE 2: LIVE AI PROCESSING, SMOOTH TEXT REVEAL & AI TELEMETRY INSIGHTS
// ==========================================================================

window.lastSkinInsights = null;

function revealTextSmoothly(element, fullText) {
    if (!element) return;
    const text = String(fullText || "");
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        element.textContent = text;
        return;
    }
    if (element._revealTimer) clearInterval(element._revealTimer);
    element.textContent = "";
    let idx = 0;
    const chunk = Math.max(2, Math.ceil(text.length / 26));
    element._revealTimer = setInterval(() => {
        idx = Math.min(text.length, idx + chunk);
        element.textContent = text.slice(0, idx);
        if (idx >= text.length) {
            clearInterval(element._revealTimer);
            element._revealTimer = null;
        }
    }, 18);
}
window.revealTextSmoothly = revealTextSmoothly;

function updateAIProcessingStage(stageIndex, statusMessage, isComplete = false) {
    const panel = document.getElementById("aiProcessingPanel");
    if (!panel) return;
    panel.classList.remove("hidden", "is-error");
    const statusEl = document.getElementById("aiProcessingStatus");
    if (statusEl && statusMessage) statusEl.textContent = statusMessage;

    const retryBtn = document.getElementById("retryAnalysisBtn");
    if (retryBtn) retryBtn.classList.add("hidden");

    const steps = panel.querySelectorAll(".ai-stage-step");
    steps.forEach((stepEl, idx) => {
        stepEl.classList.remove("is-done", "is-active");
        if (isComplete || idx < stageIndex) {
            stepEl.classList.add("is-done");
        } else if (idx === stageIndex) {
            stepEl.classList.add("is-active");
        }
    });
}
window.updateAIProcessingStage = updateAIProcessingStage;

function showAIProcessingError(message) {
    const panel = document.getElementById("aiProcessingPanel");
    if (!panel) return;
    panel.classList.remove("hidden");
    panel.classList.add("is-error");
    const statusEl = document.getElementById("aiProcessingStatus");
    if (statusEl) statusEl.textContent = message || "Request failed. Retry or continue with clinical fallback.";
    const retryBtn = document.getElementById("retryAnalysisBtn");
    if (retryBtn) retryBtn.classList.remove("hidden");
}
window.showAIProcessingError = showAIProcessingError;

function syncHomeAdherenceMeter() {
    const barFill = document.getElementById("homeAdherenceFill");
    const pctLabel = document.getElementById("homeAdherencePct");
    if (!barFill && !pctLabel) return;
    let pct = 0;
    try {
        const savedRegimen = JSON.parse(localStorage.getItem(ADOPTED_REGIMEN_KEY) || "null");
        const today = getTodayKey();
        if (savedRegimen && ((savedRegimen.am && savedRegimen.am.length) || (savedRegimen.pm && savedRegimen.pm.length))) {
            const checks = getAdoptedChecks();
            const total = (savedRegimen.am?.length || 0) + (savedRegimen.pm?.length || 0);
            const amDone = (savedRegimen.am || []).filter((_, i) => !!checks.am?.[i]).length;
            const pmDone = (savedRegimen.pm || []).filter((_, i) => !!checks.pm?.[i]).length;
            pct = total > 0 ? Math.round(((amDone + pmDone) / total) * 100) : 0;
        } else {
            const trackerData = JSON.parse(localStorage.getItem(TRACKER_STORAGE_KEY) || "{}");
            const amDone = trackerData.am && trackerData.currentDay === today;
            const pmDone = trackerData.pm && trackerData.currentDay === today;
            pct = (amDone ? 50 : 0) + (pmDone ? 50 : 0);
        }
    } catch (_) {}
    if (barFill) barFill.style.width = `${pct}%`;
    if (pctLabel) pctLabel.textContent = `${pct}%`;
}

const _origUpdateOverviewTelemetry = window.updateOverviewTelemetry;
window.updateOverviewTelemetry = function () {
    if (typeof _origUpdateOverviewTelemetry === "function") {
        _origUpdateOverviewTelemetry();
    }
    syncHomeAdherenceMeter();
};

async function fetchSkinInsights(forceRefresh = false) {
    const card = document.getElementById("aiInsightsCard");
    if (!card) return;

    const skeleton = document.getElementById("insightsSkeleton");
    const contentWrap = document.getElementById("insightsContent");
    const badgeEl = document.getElementById("insightsSourceBadge");
    const summaryEl = document.getElementById("insightsSummaryText");
    const suggestionsEl = document.getElementById("insightsSuggestionsList");
    const metricsEl = document.getElementById("insightsMetricsRow");
    const disclaimerEl = document.getElementById("insightsDisclaimer");
    const emptyActionEl = document.getElementById("insightsEmptyAction");

    if (skeleton) skeleton.classList.remove("hidden");
    if (contentWrap) contentWrap.classList.add("hidden");

    const logsMap = (typeof getLifestyleLogs === "function") ? getLifestyleLogs() : {};
    const logsArr = Object.keys(logsMap).sort().map((dateKey) => ({
        date: dateKey,
        sleep: logsMap[dateKey].sleep || "",
        stress: logsMap[dateKey].stress || "",
        triggers: Array.isArray(logsMap[dateKey].dietTriggers)
            ? logsMap[dateKey].dietTriggers
            : (logsMap[dateKey].triggers || []),
        feel: logsMap[dateKey].skinFeel || logsMap[dateKey].feel || ""
    }));

    const headers = { "Content-Type": "application/json" };
    const token = typeof getAuthToken === "function" ? getAuthToken() : null;
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const isPregSafe = !!document.getElementById("pregnancySafeToggle")?.checked;
    const allergies = Array.from(document.querySelectorAll(".allergy-chip.active")).map(el => el.dataset.allergy).filter(Boolean);

    try {
        const res = await fetch(`${API_BASE_URL}/api/insights`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                logs: logsArr,
                safetyProfile: { pregnancySafe: isPregSafe, allergies }
            })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `Status ${res.status}`);

        window.lastSkinInsights = data;

        if (badgeEl) {
            const isGroq = data.source === "groq";
            badgeEl.textContent = isGroq ? "Llama 3.3" : "Rule-based";
            badgeEl.className = `insights-source-badge ${isGroq ? "source-groq" : "source-rule"}`;
        }

        if (summaryEl) {
            if (forceRefresh) revealTextSmoothly(summaryEl, data.summary || "");
            else summaryEl.textContent = data.summary || "";
        }

        if (suggestionsEl) {
            suggestionsEl.innerHTML = (data.suggestions || []).map((item) => `<li>${escapeHtmlSafe(item)}</li>`).join("");
        }

        if (metricsEl) {
            const m = data.metrics || {};
            if (m.insufficientData) {
                metricsEl.innerHTML = `<span class="insight-metric-chip">Logged Days: <strong class="mono-metric">${m.entriesAnalyzed ?? 0}/3</strong></span>`;
                if (emptyActionEl) emptyActionEl.classList.remove("hidden");
            } else {
                if (emptyActionEl) emptyActionEl.classList.add("hidden");
                const deltaSign = (m.weekOverWeekChangePct || 0) > 0 ? "+" : "";
                metricsEl.innerHTML = `
                    <span class="insight-metric-chip">Barrier Avg: <strong class="mono-metric">${m.avgBarrierScore ?? "--"}/100</strong></span>
                    <span class="insight-metric-chip">Trend Delta: <strong class="mono-metric">${deltaSign}${m.weekOverWeekChangePct ?? 0}%</strong></span>
                    <span class="insight-metric-chip">Avg Sleep: <strong class="mono-metric">${m.avgSleepHours ?? "--"}h</strong></span>
                    <span class="insight-metric-chip">Top Trigger: <strong>${escapeHtmlSafe(m.strongestTrigger || "None")}</strong></span>
                `;
            }
        }

        if (disclaimerEl && data.disclaimer) {
            disclaimerEl.textContent = data.disclaimer;
        }
    } catch (err) {
        if (badgeEl) {
            badgeEl.textContent = "Offline Fallback";
            badgeEl.className = "insights-source-badge source-rule";
        }
        if (summaryEl) {
            summaryEl.textContent = "Unable to reach /api/insights right now. Ensure your backend is running or click Retry.";
        }
        if (suggestionsEl) {
            suggestionsEl.innerHTML = "<li>Keep logging daily sleep, stress, and triggers in Vanity &amp; Logs.</li>";
        }
        if (metricsEl) metricsEl.innerHTML = "";
        if (emptyActionEl) emptyActionEl.classList.remove("hidden");
    } finally {
        if (skeleton) skeleton.classList.add("hidden");
        if (contentWrap) contentWrap.classList.remove("hidden");
    }
}
window.fetchSkinInsights = fetchSkinInsights;


