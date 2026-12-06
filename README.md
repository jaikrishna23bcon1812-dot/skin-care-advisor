# SkinCare AI Advisor

A full-stack **Clinical Dermatology & Ingredient Telemetry PWA** built with zero-bundler Vanilla HTML5/CSS3/ES6+, Node.js/Express, MongoDB Atlas, and **Groq Llama 3.3** (`llama-3.3-70b-versatile`) with a deterministic **Clinical Safety Gate** engine.

---

## Core Clinical Capabilities

- **Spatial Dark-Glass Clinical UI (`v9`)**: Translucent glassmorphic workspace with an interactive **AI Doctor Facial Zone Scanner** (`Forehead`, `T-Zone`, `Cheeks`, `Chin`), 5 animated SVG epidermal telemetry rings, and high-contrast light/dark mode persistence.
- **Groq Llama 3.3 Routine Formulation (`POST /api/analysis/routine`)**: Generates personalized AM/PM skincare protocols calibrated to phenotype, climate exposome, and medical safety constraints, backed by a deterministic clinical fallback when offline or unkeyed.
- **Deterministic Clinical Safety Gate (`enforceSafetySanitizer`)**: Hard-enforces ingredient exclusions across AI outputs for **Pregnancy/Nursing** (strips retinoids, hydroquinone, high-dose BHA) and allergies (**Salicylates**, **Fragrance/Essential Oils**, **Nuts/Mandelic Acid**, **Rosacea sensitivity**), verified continuously via `backend/verify-safety.js`.
- **Longitudinal AI Telemetry Insights (`POST /api/insights`)**: Computes average barrier score, week-over-week trend delta, sleep/stress metrics, and top breakout triggers from lifestyle logs using Groq Llama 3.3 + deterministic rule-based fallback.
- **Live 5-Stage AI Processing Pipeline & Optical Vision Triage**: Real-time staged execution progress during consultation + WebRTC camera / photo upload scanner (`POST /api/analysis/photo`).
- **Command Palette & Ergonomics**: Instant `Ctrl / Cmd + K` modal navigation & workflow launcher, `?` keyboard shortcut reference, and arrow-key skin journey comparison scrubbing.
- **Ingredient Lab & 4-Axis INCI Scanner**: Active layering interaction matrix (`Retinol + AHA/BHA`, etc.), comedogenic screener, and full INCI label scanner flagging pregnancy contraindications, pore-clogging lipids, Malassezia triggers, and common irritants.
- **Exposome Shield, PAO Vanity & Clinical A4 PDF Export**: Live Open-Meteo UV/humidity alerts, Period-After-Opening shelf countdowns bound to AM/PM routine steps, bilingual EN/HI translation (`translations.js`), and print-ready A4 dermatologist reports.

---

## System Architecture

```mermaid
flowchart LR
    UI["Vercel PWA Frontend<br/>Vanilla HTML5 / CSS3 / ES6+ &amp; SW v9"]
    GIS["Google Identity Services<br/>OAuth 2.0"]
    METEO["Open-Meteo API<br/>Live UV &amp; Humidity"]
    API["Render Express Backend<br/>server.js + Safety Gate"]
    GROQ["Groq Cloud API<br/>Llama 3.3 70B Versatile"]
    DB["MongoDB Atlas<br/>Mongoose User Vault"]

    UI <-->|"HTTPS JSON / JWT"| API
    UI <-->|"GPS Weather"| METEO
    UI <-->|"ID Token"| GIS
    API <-->|"Formulation &amp; Insights"| GROQ
    API <-->|"Users, Routines &amp; Sync"| DB
```

---

## API Reference

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health`, `/api/health` | Public | Liveness check returning uptime and `groqConfigured` flag |
| `POST` | `/api/analysis`, `/api/analysis/routine` | Optional | Generates AM/PM routine via Groq Llama 3.3 or fallback, sanitized by Safety Gate |
| `POST` | `/api/analysis/photo` | Optional | Vision analysis for uploaded skin check-in photo |
| `POST` | `/api/insights` | Optional JWT | Computes barrier metrics + personalized recommendations from lifestyle logs |
| `POST` | `/api/auth/register` | Public | Registers account (`bcrypt` hashed password) & issues JWT |
| `POST` | `/api/auth/login` | Public | Authenticates email/password credentials & issues JWT |
| `POST` | `/api/auth/google` | Public | Verifies Google OAuth ID token & issues JWT |
| `GET` | `/api/auth/profile`, `/api/auth/me` | Bearer JWT | Returns sanitized user profile, streak, vanity & lifestyle history |
| `PUT` | `/api/auth/sync` | Bearer JWT | Atomic validated sync of skin profile, vanity items, lifestyle logs & routine history |
| `PUT` | `/api/auth/streak` | Bearer JWT | Updates adherence streak counter |
| `PUT` | `/api/auth/change-password` | Bearer JWT | Changes account password after verifying current hash |
| `GET` | `/api/auth/export-data` | Bearer JWT | GDPR JSON export of all stored user records |
| `DELETE` | `/api/auth/progress-photos` | Bearer JWT | Removes stored baseline/current skin check-in photos |
| `DELETE` | `/api/auth/account` | Bearer JWT | Permanently deletes user account & cloud state |

---

## Project Structure

```text
skin-care-advisor/
├── frontend/
│   ├── index.html              # Single-page Clinical Telemetry Workspace (7 views + modals)
│   ├── style.css               # Dark-glass v9 design system + @media print A4 layout
│   ├── script.js               # State engine, Safety Gate UX, INCI scanner, Telemetry & Print
│   ├── command-palette.js      # Ctrl+K command palette, ? shortcuts & modal focus trapping
│   ├── translations.js         # English / Hindi bilingual runtime dictionaries
│   ├── sw.js                   # Service Worker (CACHE_NAME: skincare-ai-clinical-v9)
│   ├── manifest.json           # PWA manifest & icon definitions
│   ├── favicon.svg             # Vector emblem
│   └── icon-*.png              # 192px, 512px, maskable-512px PWA icons
├── backend/
│   ├── server.js               # Express host, Helmet, CORS, fail-fast startup, JSON error handling
│   ├── routes/
│   │   ├── analysis.js         # Groq Llama 3.3 consultation + enforceSafetySanitizer()
│   │   ├── insights.js         # Longitudinal metrics + AI/rule-based recommendations
│   │   └── auth.js             # Auth, Google OAuth, hardened PUT /sync, GDPR export/delete
│   ├── models/
│   │   └── User.js             # Mongoose schema for users, vanity, logs, routines & lastSyncedAt
│   ├── verify-safety.js        # Deterministic Safety Gate regression suite (4 clinical assertions)
│   ├── .env.example            # Required and optional environment variable template
│   └── package.json            # Express backend dependencies
├── SELECTOR_CHECKLIST.md       # Preserved DOM ID, runtime CSS & localStorage contract
└── CLEANUP_LOG.md              # Audit log of dead legacy modules removed in Phase 1
```

---

## Environment Variables (`backend/.env`)

| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | Optional (`5000`) | HTTP port for the Express server |
| `MONGO_URI` / `MONGODB_URI` | Required | MongoDB Atlas connection URI |
| `JWT_SECRET` | Required | Signing secret for session JWT tokens |
| `GROQ_API_KEY` | Recommended | Groq Cloud API key powering Llama 3.3 routines & insights (deterministic fallbacks activate when absent) |
| `GOOGLE_CLIENT_ID` | Recommended | Google Identity Services OAuth Client ID |
| `OPENROUTER_API_KEY` | Optional | Optional fallback vision model key for `/api/analysis/photo` |
| `CORS_ORIGIN` | Optional | Comma-separated additional allowed frontend origins |

---

## Local Development & Verification

1. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```
2. **Configure environment variables:**
   Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `GROQ_API_KEY`.
3. **Run the Safety Gate verification suite:**
   ```bash
   node backend/verify-safety.js
   ```
   Expected output: `4/4` clinical safety gate checks passing (`exit code 0`).
4. **Start the server (serves both API and `frontend/` static PWA):**
   ```bash
   cd backend
   npm start
   ```
   Open `http://localhost:5000`.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Open Command Palette (jump to any view, load demo data, scan INCI, export PDF) |
| `?` | Open Keyboard Shortcuts Reference dialog |
| `ArrowUp` / `ArrowDown` | Navigate filtered items in the Command Palette |
| `ArrowLeft` / `ArrowRight` | Scrub Before/After divider handle in **Visual Skin Journey** |
| `Esc` | Dismiss active modal, Command Palette, or Shortcuts dialog |

---

## Medical Disclaimer

SkinCare AI Advisor is an educational and clinical decision-support prototype created for academic evaluation. Ingredient audits, UV exposure advisories, and generated skincare protocols do **not** constitute a medical diagnosis, prescription, or substitute for in-person care from a board-certified dermatologist or obstetrician.
