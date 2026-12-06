const express = require("express");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const authRouter = require("./auth");
const { enforceSafetySanitizer } = require("./analysis");

const router = express.Router();

const DISCLAIMER_TEXT = "Informational skincare telemetry only; not a substitute for professional dermatological or medical advice.";

// Light in-memory rate limiting for AI insights generation
const insightsLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many insight requests. Please wait a moment before retrying." },
});

function parseOptionalUser(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }
    const token = authHeader.split(" ")[1];
    try {
        return jwt.verify(token, process.env.JWT_SECRET || "defaultsecret");
    } catch (_) {
        return null;
    }
}

function parseSleepHours(rawSleep) {
    if (typeof rawSleep === "number" && Number.isFinite(rawSleep)) {
        return Math.max(0, Math.min(24, rawSleep));
    }
    const s = String(rawSleep || "").toLowerCase();
    if (s.includes("<") || s.includes("low")) return 5.2;
    if (s.includes("8+")) return 8.5;
    if (s.includes("6") && s.includes("8")) return 7.0;
    const match = s.match(/(\d+(\.\d+)?)/);
    return match ? Math.max(0, Math.min(24, parseFloat(match[1]))) : 7.0;
}

function parseStressLevel(rawStress) {
    if (typeof rawStress === "number" && Number.isFinite(rawStress)) {
        return Math.max(1, Math.min(10, rawStress));
    }
    const s = String(rawStress || "").toLowerCase();
    if (s.includes("high")) return 8;
    if (s.includes("low")) return 2.5;
    return 5;
}

function parseBarrierScore(entry) {
    const explicit = entry.barrierScore ?? entry.skinRating ?? entry.rating;
    if (typeof explicit === "number" && Number.isFinite(explicit)) {
        // Normalize 1-5 or 1-10 ratings to 0-100 scale if small
        if (explicit <= 5) return Math.round((explicit / 5) * 100);
        if (explicit <= 10) return Math.round((explicit / 10) * 100);
        return Math.max(10, Math.min(100, Math.round(explicit)));
    }
    const feel = String(entry.feel || entry.skinFeel || "").toLowerCase();
    let base = 75;
    if (feel.includes("calm")) base = 86;
    else if (feel.includes("oily")) base = 72;
    else if (feel.includes("dry") || feel.includes("flaky")) base = 64;
    else if (feel.includes("breakout")) base = 54;

    const sleepH = parseSleepHours(entry.sleep);
    const stressN = parseStressLevel(entry.stress);
    if (sleepH < 6) base -= 5;
    if (stressN >= 7) base -= 5;
    return Math.max(20, Math.min(98, base));
}

function computeDeterministicMetrics(logs, scoreHistory) {
    const sorted = [...logs].sort((a, b) => {
        const da = Date.parse(a.date || a.savedAt || "");
        const db = Date.parse(b.date || b.savedAt || "");
        if (!Number.isNaN(da) && !Number.isNaN(db)) return da - db;
        return 0;
    });

    const sleepValues = [];
    const stressValues = [];
    const hydrationValues = [];
    const barrierSeries = [];
    const triggerStats = {};
    let calmCount = 0;

    sorted.forEach((entry) => {
        const sleepH = parseSleepHours(entry.sleep);
        const stressN = parseStressLevel(entry.stress);
        const barrier = parseBarrierScore(entry);
        const feel = String(entry.feel || entry.skinFeel || "").toLowerCase();
        if (feel.includes("calm")) calmCount += 1;

        sleepValues.push(sleepH);
        stressValues.push(stressN);
        barrierSeries.push(barrier);

        if (typeof entry.hydration === "number" && Number.isFinite(entry.hydration)) {
            hydrationValues.push(Math.max(0, Math.min(100, entry.hydration)));
        }

        const isFlare = barrier < 72 || feel.includes("breakout") || feel.includes("dry");
        const entryTriggers = new Set();
        if (stressN >= 7) entryTriggers.add("High Stress");
        if (sleepH < 6) entryTriggers.add("Low Sleep (<6h)");
        if (entry.dairy === true) entryTriggers.add("Dairy");
        if (entry.sugar === true || (typeof entry.sugar === "number" && entry.sugar > 30)) entryTriggers.add("High Sugar");

        const rawList = Array.isArray(entry.triggers)
            ? entry.triggers
            : (Array.isArray(entry.dietTriggers) ? entry.dietTriggers : []);
        rawList.forEach((t) => {
            const label = String(t || "").trim();
            if (label && label.toLowerCase() !== "none") entryTriggers.add(label);
        });

        entryTriggers.forEach((t) => {
            if (!triggerStats[t]) triggerStats[t] = { total: 0, flareCount: 0 };
            triggerStats[t].total += 1;
            if (isFlare) triggerStats[t].flareCount += 1;
        });
    });

    const avg = (arr) => arr.length > 0 ? Number((arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1)) : 0;

    let seriesForDelta = barrierSeries;
    if (Array.isArray(scoreHistory) && scoreHistory.length >= 2) {
        const numericHist = scoreHistory.map(Number).filter(Number.isFinite);
        if (numericHist.length >= 2) seriesForDelta = numericHist;
    }

    const mid = Math.floor(seriesForDelta.length / 2);
    const firstSlice = seriesForDelta.slice(0, mid);
    const secondSlice = seriesForDelta.slice(mid);
    const prevAvg = avg(firstSlice);
    const recentAvg = avg(secondSlice);
    const weekOverWeekChangePct = prevAvg > 0
        ? Math.round(((recentAvg - prevAvg) / prevAvg) * 100)
        : 0;

    let strongestTrigger = "None detected";
    let bestScore = 0;
    Object.entries(triggerStats).forEach(([label, stat]) => {
        const score = stat.flareCount * 2 + stat.total;
        if (stat.flareCount > 0 && score > bestScore) {
            bestScore = score;
            strongestTrigger = label;
        }
    });

    return {
        entriesAnalyzed: sorted.length,
        avgBarrierScore: Math.round(avg(barrierSeries)),
        weekOverWeekChangePct,
        avgSleepHours: avg(sleepValues),
        avgStressLevel: avg(stressValues),
        avgHydrationPct: hydrationValues.length > 0 ? Math.round(avg(hydrationValues)) : null,
        calmDaysPct: Math.round((calmCount / sorted.length) * 100),
        strongestTrigger,
        insufficientData: false
    };
}

function buildRuleBasedInsights(metrics) {
    const trendWord = metrics.weekOverWeekChangePct > 0
        ? `improved by ${metrics.weekOverWeekChangePct}%`
        : (metrics.weekOverWeekChangePct < 0
            ? `declined by ${Math.abs(metrics.weekOverWeekChangePct)}%`
            : "held steady (0% net change)");

    const triggerSentence = metrics.strongestTrigger !== "None detected"
        ? `Your strongest flare-up correlation across logged days is ${metrics.strongestTrigger}.`
        : "No recurring dietary or stress flare triggers were correlated across recent logs.";

    const summary = `Across ${metrics.entriesAnalyzed} logged days, your computed barrier index averages ${metrics.avgBarrierScore}/100 and ${trendWord} over the comparison window. Average sleep is ${metrics.avgSleepHours} hrs/night with a mean stress rating of ${metrics.avgStressLevel}/10. ${triggerSentence}`;

    const suggestions = [];
    if (metrics.weekOverWeekChangePct < 0 || metrics.avgBarrierScore < 72) {
        suggestions.push("Prioritize a fragrance-free ceramide and squalane barrier moisturizer for 5–7 evenings while pausing strong leave-on acids.");
    } else {
        suggestions.push("Maintain your current barrier-first cleansing and broad-spectrum SPF 50 routine consistency.");
    }

    if (metrics.avgSleepHours < 6.5 || metrics.avgStressLevel >= 6.5) {
        suggestions.push("Add niacinamide 5% or centella asiatica in the morning to buffer cortisol-linked erythema and sebum spikes.");
    } else {
        suggestions.push("Keep sleep consistency above 7 hours/night to support overnight epidermal lipid recovery.");
    }

    if (metrics.strongestTrigger !== "None detected") {
        suggestions.push(`Track skin recovery 48 hours after ${metrics.strongestTrigger} exposure to confirm sensitivity thresholds.`);
    } else {
        suggestions.push("Continue daily check-ins for 7+ days to maintain high-confidence exposome correlation tracking.");
    }

    return { summary, suggestions: suggestions.slice(0, 3) };
}

function sanitizeSuggestionsWithSafetyGate(suggestions, safetyProfile) {
    if (!Array.isArray(suggestions) || !safetyProfile) return suggestions;
    // Route any ingredient/product suggestion strings through the sacred Safety Gate sanitizer
    const sanitized = enforceSafetySanitizer(
        { routine: { am: suggestions, pm: [] } },
        safetyProfile
    );
    return Array.isArray(sanitized?.routine?.am) ? sanitized.routine.am : suggestions;
}

// POST /api/insights
router.post("/", insightsLimiter, async (req, res) => {
    try {
        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({ error: "Request body must be a JSON object." });
        }

        const { logs, scoreHistory, safetyProfile } = req.body;

        if (logs !== undefined && !Array.isArray(logs)) {
            return res.status(400).json({ error: "Field 'logs' must be an array of daily log objects." });
        }
        if (scoreHistory !== undefined && !Array.isArray(scoreHistory)) {
            return res.status(400).json({ error: "Field 'scoreHistory' must be an array of numeric scores." });
        }
        if (Array.isArray(logs) && logs.length > 200) {
            return res.status(400).json({ error: "Too many log entries supplied (maximum 200 per request)." });
        }

        let candidateLogs = Array.isArray(logs) ? logs : [];

        if (candidateLogs.length === 0) {
            const decodedUser = parseOptionalUser(req);
            if (decodedUser && decodedUser.id && typeof authRouter.findUserById === "function") {
                const userDoc = await authRouter.findUserById(decodedUser.id);
                if (userDoc && Array.isArray(userDoc.lifestyleLogs) && userDoc.lifestyleLogs.length > 0) {
                    candidateLogs = userDoc.lifestyleLogs;
                }
            }
        }

        if (candidateLogs.some((item) => !item || typeof item !== "object" || Array.isArray(item))) {
            return res.status(400).json({ error: "Every entry in 'logs' must be a valid log object." });
        }

        const sanitizedLogs = candidateLogs.slice(-30);

        if (sanitizedLogs.length < 3) {
            return res.status(200).json({
                summary: `Not enough daily check-in data yet (${sanitizedLogs.length}/3 entries logged). Add at least 3 daily logs in Vanity & Logs or click Load Sample Clinical Profile to generate trend insights.`,
                suggestions: [
                    "Record 3 consecutive days of sleep, stress, diet triggers, and skin feel.",
                    "Use Load Sample Clinical Profile in the sidebar to inspect a pre-populated 3-day correlation demo."
                ],
                metrics: {
                    entriesAnalyzed: sanitizedLogs.length,
                    insufficientData: true
                },
                source: "rule-based",
                generatedAt: new Date().toISOString(),
                disclaimer: DISCLAIMER_TEXT
            });
        }

        const metrics = computeDeterministicMetrics(sanitizedLogs, scoreHistory);
        const fallback = buildRuleBasedInsights(metrics);
        let summary = fallback.summary;
        let suggestions = fallback.suggestions;
        let source = "rule-based";

        const groqKey = process.env.GROQ_API_KEY;
        if (groqKey) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            try {
                const prompt = `Analyze these exact computed skincare telemetry metrics and return ONLY valid JSON:
Metrics: ${JSON.stringify(metrics)}
Strict rules:
- Cite ONLY the exact numbers provided in Metrics; never invent statistics.
- Write "summary": 2 to 4 concise clinical sentences.
- Write "suggestions": array of up to 3 short, safe skincare/habit recommendations (avoid retinoids/hydroquinone unless specified; prefer barrier ceramides, niacinamide, centella, SPF).
JSON schema: { "summary": "...", "suggestions": ["...", "..."] }`;

                const aiResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                    method: "POST",
                    signal: controller.signal,
                    headers: {
                        "Authorization": `Bearer ${groqKey}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        model: "llama-3.3-70b-versatile",
                        messages: [
                            { role: "system", content: "You are a cautious clinical dermatology telemetry assistant. Return valid JSON only." },
                            { role: "user", content: prompt }
                        ],
                        temperature: 0.3
                    })
                });

                clearTimeout(timeoutId);

                if (aiResponse.ok) {
                    const payload = await aiResponse.json();
                    let rawText = payload?.choices?.[0]?.message?.content || "";
                    rawText = rawText.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/, "").trim();
                    const parsed = JSON.parse(rawText);
                    if (typeof parsed.summary === "string" && parsed.summary.trim().length > 10 && Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0) {
                        summary = parsed.summary.trim();
                        suggestions = parsed.suggestions.slice(0, 3).map((s) => String(s).trim()).filter(Boolean);
                        source = "groq";
                    }
                }
            } catch (aiErr) {
                clearTimeout(timeoutId);
                console.warn("Groq insights fallback triggered:", aiErr.message);
            }
        }

        // Always sanitize any ingredient recommendations against active safety constraints
        suggestions = sanitizeSuggestionsWithSafetyGate(suggestions, safetyProfile);

        return res.status(200).json({
            summary,
            suggestions,
            metrics,
            source,
            generatedAt: new Date().toISOString(),
            disclaimer: DISCLAIMER_TEXT
        });
    } catch (error) {
        console.error("Insights route error:", error.message);
        return res.status(500).json({ error: "Failed to compute skin insights" });
    }
});

module.exports = router;
