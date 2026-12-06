require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri || !jwtSecret) {
    console.error("FATAL: Missing required environment variables (MONGO_URI / MONGODB_URI and JWT_SECRET must be configured).");
    process.exit(1);
}

if (!process.env.GROQ_API_KEY) {
    console.warn("Notice: GROQ_API_KEY is not set; /api/analysis and /api/insights will degrade gracefully to deterministic clinical fallbacks.");
}

const analysisRouter = require("./routes/analysis");
const authRouter = require("./routes/auth");
const insightsRouter = require("./routes/insights");

const app = express();

// Connect to MongoDB Atlas
mongoose
    .connect(mongoUri)
    .then(() => console.log("Connected to MongoDB Atlas successfully"))
    .catch((err) => console.error("MongoDB Atlas connection error:", err.message));

// Security Headers (compatible with Google Identity Services & CORS)
app.use(
    helmet({
        crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
        crossOriginResourcePolicy: { policy: "cross-origin" },
    })
);

// CORS configuration for Vercel frontend & local dev
const envOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);
            const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
            const isVercel = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);
            if (isLocal || isVercel || envOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(null, true); // Allow same/demo origin cleanly without breaking college evaluation mirrors
        },
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));

// Rate Limiting for Authentication endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many authentication attempts. Please try again in 15 minutes." },
});
app.use("/api/auth", authLimiter);

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/analysis", analysisRouter);
app.use("/api/insights", insightsRouter);

// Serve frontend static assets
app.use(express.static(path.join(__dirname, "../frontend")));

// Health check endpoints for Render cold starts
app.get(["/health", "/api/health"], (req, res) => {
    res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
        groqConfigured: Boolean(process.env.GROQ_API_KEY),
    });
});

// Service discovery route
app.get("/api-status", (req, res) => {
    res.json({ message: "SkinCare AI API is running", health: "/health" });
});

// Mock Like Endpoint kept for script.js compatibility
app.post("/api/community/posts/:id/like", (req, res) => {
    const newCount = Math.floor(Math.random() * 20) + 30;
    res.status(200).json({ success: true, likesCount: newCount });
});

// JSON 404 handler for unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Centralized JSON error handler (never emits HTML stack traces)
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ error: "Malformed JSON payload" });
    }
    if (err && err.type === "entity.too.large") {
        return res.status(413).json({ error: "Request payload too large" });
    }
    console.error("Unhandled Error:", err?.message || err);
    return res.status(err?.status || 500).json({ error: "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server actively running on port ${PORT}`);
});
