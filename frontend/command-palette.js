/**
 * SkinCare AI — Command Palette (Ctrl+K / Cmd+K), Keyboard Shortcuts, and WCAG Modal Focus Management
 * Calls existing global handlers and view switches without duplicating application logic.
 */
(function () {
    const COMMANDS = [
        // Navigation
        { id: "nav-home", group: "Navigate", label: "Overview Dashboard", keywords: "home telemetry heatmap insights score", hint: "View 1", run: () => window.switchAppView && window.switchAppView("home") },
        { id: "nav-consult", group: "Navigate", label: "AI Skin Consultation", keywords: "consult questionnaire photo selfie safety gate", hint: "View 2", run: () => window.switchAppView && window.switchAppView("consult") },
        { id: "nav-regimen", group: "Navigate", label: "Active Regimen & Adherence", keywords: "routine am pm steps streak snapshots", hint: "View 3", run: () => window.switchAppView && window.switchAppView("regimen") },
        { id: "nav-climate", group: "Navigate", label: "Climate & UV Shield", keywords: "weather uv humidity open-meteo gps", hint: "View 4", run: () => window.switchAppView && window.switchAppView("climate") },
        { id: "nav-vanity", group: "Navigate", label: "My Vanity & Lifestyle Logs", keywords: "pao expiry shelf products sleep stress triggers", hint: "View 5", run: () => window.switchAppView && window.switchAppView("vanity") },
        { id: "nav-lab", group: "Navigate", label: "Ingredient Lab & INCI Scanner", keywords: "compatibility pore comedogenic inci scanner", hint: "View 6", run: () => window.switchAppView && window.switchAppView("lab") },
        { id: "nav-journey", group: "Navigate", label: "Visual Skin Journey", keywords: "before after slider day 1 day 30 photos", hint: "View 7", run: () => window.switchAppView && window.switchAppView("journey") },

        // Actions (wired to existing controls/handlers)
        {
            id: "act-generate",
            group: "Actions",
            label: "Generate AI Routine",
            keywords: "analyze routine llama groq prescription",
            hint: "AI",
            run: () => {
                if (window.switchAppView) window.switchAppView("consult");
                if (typeof window.handleAnalyze === "function") window.handleAnalyze();
            }
        },
        {
            id: "act-inci",
            group: "Actions",
            label: "Run INCI Label Analyzer (Sample)",
            keywords: "inci label scan paste check ingredients",
            hint: "Lab",
            run: () => {
                if (window.switchAppView) window.switchAppView("lab");
                if (typeof window.pasteSampleInciLabel === "function") window.pasteSampleInciLabel();
            }
        },
        {
            id: "act-photo",
            group: "Actions",
            label: "Analyze Facial Photo / Open Selfie Drawer",
            keywords: "camera selfie upload scan face",
            hint: "Vision",
            run: () => {
                if (window.switchAppView) window.switchAppView("consult");
                const drawer = document.getElementById("selfieScannerDrawer");
                if (drawer && drawer.classList.contains("hidden") && typeof window.toggleSelfieScanner === "function") {
                    window.toggleSelfieScanner();
                }
            }
        },
        {
            id: "act-demo-load",
            group: "Actions",
            label: "Load Demo Clinical Profile",
            keywords: "sample demo vanity logs populate",
            hint: "Demo",
            run: () => typeof window.loadSampleClinicalProfile === "function" && window.loadSampleClinicalProfile()
        },
        {
            id: "act-demo-reset",
            group: "Actions",
            label: "Reset Demo Data",
            keywords: "clear reset baseline demo",
            hint: "Demo",
            run: () => typeof window.resetDemoProfile === "function" && window.resetDemoProfile()
        },
        {
            id: "act-insights",
            group: "Actions",
            label: "Refresh AI Telemetry Insights",
            keywords: "insights trends llama barrier refresh",
            hint: "POST",
            run: () => {
                if (window.switchAppView) window.switchAppView("home");
                if (typeof window.fetchSkinInsights === "function") window.fetchSkinInsights(true);
            }
        },
        {
            id: "act-export",
            group: "Actions",
            label: "Export Clinical PDF Report",
            keywords: "print pdf dermatologist summary report",
            hint: "Print",
            run: () => typeof window.exportDermatologistSummary === "function" ? window.exportDermatologistSummary() : window.print()
        },
        {
            id: "act-theme",
            group: "Actions",
            label: "Toggle Dark / Light Theme",
            keywords: "dark light mode appearance theme",
            hint: "Theme",
            run: () => typeof window.toggleDarkMode === "function" && window.toggleDarkMode()
        },
        {
            id: "act-lang",
            group: "Actions",
            label: "Toggle Language (English / Hindi)",
            keywords: "language hindi english i18n translate",
            hint: "EN/HI",
            run: () => typeof window.toggleLanguage === "function" && window.toggleLanguage()
        },
        {
            id: "act-settings",
            group: "Actions",
            label: "Open Account & Privacy Settings",
            keywords: "settings gdpr password export delete",
            hint: "Account",
            run: () => typeof window.openSettingsModal === "function" && window.openSettingsModal()
        },
        {
            id: "act-shortcuts",
            group: "Actions",
            label: "Keyboard Shortcuts Guide",
            keywords: "help keyboard shortcuts keys ?",
            hint: "?",
            run: () => openShortcutsModal()
        }
    ];

    let activeIndex = 0;
    let filtered = [...COMMANDS];
    let lastFocusedBeforeModal = null;

    function getFocusableElements(container) {
        if (!container) return [];
        return Array.from(
            container.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
    }

    // Generic accessible focus trap + Esc handling for any open .modal-overlay
    function handleDialogKeydown(e) {
        const openModal = document.querySelector(".modal-overlay:not(.hidden)");
        if (!openModal) return;

        if (e.key === "Escape") {
            if (openModal.id === "commandPaletteModal") {
                e.preventDefault();
                closeCommandPalette();
            } else if (openModal.id === "shortcutsModal") {
                e.preventDefault();
                closeShortcutsModal();
            } else if (openModal.id === "authModal" && typeof window.closeAuthModal === "function") {
                e.preventDefault();
                window.closeAuthModal();
                restorePriorFocus();
            } else if (openModal.id === "settingsModal" && typeof window.closeSettingsModal === "function") {
                e.preventDefault();
                window.closeSettingsModal();
                restorePriorFocus();
            }
            return;
        }

        if (e.key === "Tab") {
            const focusables = getFocusableElements(openModal);
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    function capturePriorFocus() {
        lastFocusedBeforeModal = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }

    function restorePriorFocus() {
        if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
            setTimeout(() => lastFocusedBeforeModal && lastFocusedBeforeModal.focus(), 10);
            lastFocusedBeforeModal = null;
        }
    }

    function fuzzyMatches(query, cmd) {
        if (!query) return true;
        const haystack = `${cmd.group} ${cmd.label} ${cmd.keywords}`.toLowerCase();
        const terms = query.toLowerCase().trim().split(/\s+/);
        return terms.every((t) => haystack.includes(t));
    }

    function renderPaletteList() {
        const listEl = document.getElementById("cmdPaletteList");
        const inputEl = document.getElementById("cmdPaletteInput");
        if (!listEl) return;

        if (filtered.length === 0) {
            listEl.innerHTML = `<div class="cmd-empty-state">No matching commands found. Try "routine", "inci", or "climate".</div>`;
            if (inputEl) inputEl.setAttribute("aria-activedescendant", "");
            return;
        }

        activeIndex = Math.max(0, Math.min(activeIndex, filtered.length - 1));
        let lastGroup = "";
        const html = filtered.map((cmd, idx) => {
            let groupHeader = "";
            if (cmd.group !== lastGroup) {
                lastGroup = cmd.group;
                groupHeader = `<div class="cmd-group-label" role="presentation">${cmd.group}</div>`;
            }
            const isSelected = idx === activeIndex;
            const optId = `cmd-opt-${cmd.id}`;
            return `${groupHeader}<button type="button" id="${optId}" role="option" aria-selected="${isSelected}" class="cmd-option ${isSelected ? "is-selected" : ""}" data-cmd-idx="${idx}">
                <span class="cmd-option-label">${cmd.label}</span>
                <kbd class="cmd-option-kbd">${cmd.hint}</kbd>
            </button>`;
        }).join("");

        listEl.innerHTML = html;
        if (inputEl) {
            inputEl.setAttribute("aria-activedescendant", `cmd-opt-${filtered[activeIndex].id}`);
        }
        const selectedEl = listEl.querySelector(".cmd-option.is-selected");
        if (selectedEl && typeof selectedEl.scrollIntoView === "function") {
            selectedEl.scrollIntoView({ block: "nearest" });
        }
    }

    function executePaletteCommand(idx) {
        const cmd = filtered[idx];
        if (!cmd) return;
        closeCommandPalette(false);
        try {
            cmd.run();
        } catch (err) {
            console.error("Command palette execution failed:", err);
        }
    }

    function openCommandPalette() {
        const modal = document.getElementById("commandPaletteModal");
        const inputEl = document.getElementById("cmdPaletteInput");
        if (!modal) return;
        capturePriorFocus();
        filtered = [...COMMANDS];
        activeIndex = 0;
        if (inputEl) inputEl.value = "";
        renderPaletteList();
        modal.classList.remove("hidden");
        modal.classList.add("active");
        if (inputEl) setTimeout(() => inputEl.focus(), 20);
    }

    function closeCommandPalette(shouldRestoreFocus = true) {
        const modal = document.getElementById("commandPaletteModal");
        if (!modal || modal.classList.contains("hidden")) return;
        modal.classList.add("hidden");
        modal.classList.remove("active");
        if (shouldRestoreFocus) restorePriorFocus();
    }

    function openShortcutsModal() {
        const modal = document.getElementById("shortcutsModal");
        if (!modal) return;
        capturePriorFocus();
        modal.classList.remove("hidden");
        modal.classList.add("active");
        const closeBtn = modal.querySelector(".modal-close");
        if (closeBtn) setTimeout(() => closeBtn.focus(), 20);
    }

    function closeShortcutsModal() {
        const modal = document.getElementById("shortcutsModal");
        if (!modal || modal.classList.contains("hidden")) return;
        modal.classList.add("hidden");
        modal.classList.remove("active");
        restorePriorFocus();
    }

    window.openCommandPalette = openCommandPalette;
    window.closeCommandPalette = closeCommandPalette;
    window.openShortcutsModal = openShortcutsModal;
    window.closeShortcutsModal = closeShortcutsModal;

    document.addEventListener("DOMContentLoaded", () => {
        const trigger = document.getElementById("cmdPaletteTrigger");
        if (trigger) {
            trigger.addEventListener("click", openCommandPalette);
        }

        const shortcutsBtn = document.getElementById("shortcutsHelpBtn");
        if (shortcutsBtn) {
            shortcutsBtn.addEventListener("click", openShortcutsModal);
        }

        const paletteModal = document.getElementById("commandPaletteModal");
        if (paletteModal) {
            paletteModal.addEventListener("click", (e) => {
                if (e.target === paletteModal) closeCommandPalette();
            });
        }

        const shortcutsModal = document.getElementById("shortcutsModal");
        if (shortcutsModal) {
            shortcutsModal.addEventListener("click", (e) => {
                if (e.target === shortcutsModal) closeShortcutsModal();
            });
        }

        const inputEl = document.getElementById("cmdPaletteInput");
        if (inputEl) {
            inputEl.addEventListener("input", () => {
                filtered = COMMANDS.filter((c) => fuzzyMatches(inputEl.value, c));
                activeIndex = 0;
                renderPaletteList();
            });
            inputEl.addEventListener("keydown", (e) => {
                if (e.key === "ArrowDown") {
                    e.preventDefault();
                    if (filtered.length > 0) {
                        activeIndex = (activeIndex + 1) % filtered.length;
                        renderPaletteList();
                    }
                } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    if (filtered.length > 0) {
                        activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
                        renderPaletteList();
                    }
                } else if (e.key === "Enter") {
                    e.preventDefault();
                    executePaletteCommand(activeIndex);
                }
            });
        }

        const listEl = document.getElementById("cmdPaletteList");
        if (listEl) {
            listEl.addEventListener("click", (e) => {
                const btn = e.target.closest(".cmd-option");
                if (!btn) return;
                const idx = parseInt(btn.getAttribute("data-cmd-idx"), 10);
                if (!Number.isNaN(idx)) executePaletteCommand(idx);
            });
        }

        // Preserve focus restoration on auth & settings modal buttons
        const authTrigger = document.getElementById("authModalBtn");
        if (authTrigger) authTrigger.addEventListener("click", capturePriorFocus, true);
        const settingsTrigger = document.getElementById("openSettingsBtn");
        if (settingsTrigger) settingsTrigger.addEventListener("click", capturePriorFocus, true);
    });

    window.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            const paletteModal = document.getElementById("commandPaletteModal");
            if (paletteModal && !paletteModal.classList.contains("hidden")) {
                closeCommandPalette();
            } else {
                openCommandPalette();
            }
            return;
        }

        if (
            e.key === "?" &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName || "")
        ) {
            e.preventDefault();
            openShortcutsModal();
            return;
        }

        handleDialogKeydown(e);
    });
})();
