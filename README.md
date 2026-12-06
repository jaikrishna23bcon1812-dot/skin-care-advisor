# SkinCare AI — Dermatological Intelligence & Routine Telemetry Platform

**SkinCare AI** is a full-stack clinical skincare advisor designed around a modern dermatology dashboard workspace. It combines multimodal AI analysis (powered by Google Gemini), real-time climate and UV telemetry, deterministic pregnancy and allergen Safety Gate enforcement, INCI label auditing, and cloud-synchronized regimen tracking.

---

## Core Capabilities

### 1. Clinical AI Dermatology Dashboard
- **Slim Icon Rail & Workspace Topbar**: Multi-view clinical shell switching seamlessly across **Overview**, **AI Consultation**, **Active Regimen**, **Climate & UV**, **Vanity & Logs**, **Ingredient Lab**, and **Skin Journey** (`frontend/index.html`, `frontend/style.css`).
- **Interactive Facial Zone Heatmap & Telemetry**: Anatomical SVG face diagram syncing forehead, T-zone, cheeks, and chin zones with the user's skin profile, paired with barrier score indicators, active alerts, and routine adherence progress.
- **One-Click Clinical Demo & Reset**: Populate realistic sample data across Vanity, Lifestyle Logs, Ingredient Lab, and Active Regimen (`✨`), or clear all local demo data back to baseline with `#resetDemoProfileBtn` (`🔄`).
- **Print-Ready Dermatologist Export**: Dedicated `@media print` A4 clinical report layout for exporting regimen summaries.

### 2. Multimodal AI Skin Consultation & Deterministic Safety Gate
- **Profile & Photo Analysis**: Supports structured questionnaire analysis (`POST /api/analysis` / `POST /api/analysis/routine`) and camera/upload photo analysis (`POST /api/analysis/photo`) using `@google/generative-ai`.
- **Deterministic Server-Side Safety Gate (`enforceSafetySanitizer`)**: Runs deterministically on every AI output in `backend/routes/analysis.js` regardless of model variance:
  - **Pregnancy / Nursing Safe Mode (`pregnancySafe: true`)**: Strips or replaces retinoids (`retinol`, `retinal`, `adapalene`, `tretinoin`, `bakuchiol`), `hydroquinone`, and `arbutin` with pregnancy-safe `10% Azelaic Acid Barrier Serum`.
  - **Allergen Filtering**: Screens and substitutes `salicylates`, `nuts` (mandelic/almond/argan/shea), and `fragrance` / `parfum` / `essential oils` (with case-insensitive allergen matching and explicit `safetyFiltered` flag).
- **Automated Verification Suite**: Verified locally via `node backend/verify-safety.js`.

### 3. Ingredient Lab & Raw INCI Label Paste Analyzer
- **Active Compatibility Checker**: Evaluates layering conflicts (e.g., Retinol + AHA/BHA, Retinol + Benzoyl Peroxide, Vitamin C + Copper Peptides).
- **Pore-Clogging Scanner & Full INCI Label Analyzer (`#inciScannerCard`)**: Parses comma- or semicolon-separated INCI lists and classifies triggers across four clinical categories with color-coded badges:
  1. **Pregnancy / Nursing Contraindications** (`Retinol`, `Retinal`, `Tretinoin`, `Adapalene`, `Tazarotene`, `Hydroquinone`, `Salicylic Acid`, `Arbutin`)
  2. **High-Comedogenic / Pore-Clogging Triggers** (`Isopropyl Myristate`, `Coconut Oil`, `Cocos Nucifera`, `Cocoa Butter`, `Lanolin`, `Algae Extract`, `Ethylhexyl Palmitate`)
  3. **Fungal-Acne (*Malassezia*) Triggers** (`Polysorbate 20`, `Polysorbate 60`, `Polysorbate 80`, `Lauric Acid`, `Myristic Acid`, `Stearic Acid`, `Galactomyces`)
  4. **Common Irritants & Allergens** (`Fragrance`, `Parfum`, `Denatured Alcohol`, `Alcohol Denat`, `Essential Oil`, `Linalool`, `Limonene`)

### 4. Vanity Shelf PAO Binding, Climate Telemetry & Skin Journey
- **Vanity Shelf ↔ Regimen Product Binding**: Track owned products with Period-After-Opening (PAO) expiry dates and bind owned products directly to AM/PM regimen steps (`skincare_bound_products`).
- **Live UV & Climate Sync**: Queries Open-Meteo / geolocation weather telemetry to adapt hydration and SPF guidance.
- **Trigger & Lifestyle Logger**: Tracks hydration, sleep, stress, sugar, and dairy correlations (`skincare_daily_logs`).
- **Interactive Before/After Visual Journey**: 50/50 drag comparison slider between baseline (Day 1) and current (Day 30) skin photos.
- **PWA & Cold-Start Mitigation**: Installable Service Worker (`frontend/sw.js`, cache version `skincare-ai-clinical-v4`) and silent startup ping to `GET /api/health`.

### 5. Authentication & Cloud Sync
- **JWT + Google OAuth Sign-In**: Standard email/password registration and login plus Google Identity Services (`POST /api/auth/google`) backed by `google-auth-library`.
- **Cloud Synchronization**: Syncs routine snapshots, vanity shelf items, daily logs, and streak metrics across devices (`PUT /api/auth/sync`, `PUT /api/auth/streak`), plus account privacy/data export and deletion controls (`GET /api/auth/export-data`, `DELETE /api/auth/account`).

---

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3 (custom design tokens, dark/light theme, `@media print`), ES6+ JavaScript, Service Worker PWA (`frontend/sw.js`).
- **Backend**: Node.js (CommonJS), Express `^4.21.2`, Mongoose `^8.9.5`, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, `multer`, `@google/generative-ai`.
- **Database**: MongoDB (Atlas or local `mongod`).

---

## Repository Layout

```text
skin-care-advisor/
├── README.md
├── LICENSE
├── backend/
│   ├── server.js                # Express app setup, CORS, /health & /api/health, API mounts
│   ├── verify-safety.js         # Deterministic Safety Gate test suite (4 assertions)
│   ├── package.json             # Express, Mongoose, Gemini AI, Google Auth dependencies
│   ├── .env.example             # Environment variable template
│   ├── models/
│   │   ├── User.js              # User profile, cloud vanity/logs/routines, streak, Google ID
│   │   ├── Analysis.js
│   │   ├── Comparison.js
│   │   ├── Post.js
│   │   └── Progress.js
│   ├── routes/
│   │   ├── auth.js              # Register, login, Google OAuth, profile, sync, export, delete
│   │   ├── analysis.js          # Gemini routine/photo analysis & enforceSafetySanitizer
│   │   ├── community.js
│   │   ├── comparison.js
│   │   ├── progress.js
│   │   └── reminder.js
│   └── utils/
│       ├── emailService.js
│       └── reminderScheduler.js
└── frontend/
    ├── index.html               # Single-shell clinical multi-view dashboard UI
    ├── style.css                # Clinical Light/Dark design tokens, dashboard & INCI styles
    ├── script.js                # Dashboard state, INCI scanner, cloud sync, telemetry & UI handlers
    ├── sw.js                    # Service worker (skincare-ai-clinical-v4)
    ├── manifest.json
    ├── favicon.svg
    └── translations.js
```

---

## API Overview

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/health`, `/api/health` | Cold-start wake-up and health check |
| `GET` | `/api-status` | JSON API status metadata |
| `POST` | `/api/auth/register` | Create user account (returns JWT) |
| `POST` | `/api/auth/login` | Authenticate user (returns JWT) |
| `POST` | `/api/auth/google` | Verify Google ID token & issue session JWT |
| `GET` | `/api/auth/profile`, `/api/auth/me` | Fetch authenticated user profile & synced state |
| `PUT` | `/api/auth/sync` | Sync vanity shelf, lifestyle logs, bound products, routine history |
| `PUT` | `/api/auth/streak` | Update AM/PM completion streak |
| `GET` | `/api/auth/export-data` | Download user clinical JSON archive |
| `DELETE` | `/api/auth/account` | Permanently remove account and stored data |
| `POST` | `/api/analysis`, `/api/analysis/routine` | Generate AI skincare regimen + run `enforceSafetySanitizer` |
| `POST` | `/api/analysis/photo` | Multimodal Gemini facial photo analysis + Safety Gate |

---

## Getting Started

### 1. Prerequisites
- Node.js `v18+`
- MongoDB Atlas URI or local MongoDB instance
- Google Gemini API Key (`GEMINI_API_KEY`)
- *(Optional)* Google OAuth Client ID (`GOOGLE_CLIENT_ID`)

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Configure `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/skincare_ai
JWT_SECRET=replace_with_a_secure_random_secret
GEMINI_API_KEY=your_google_gemini_api_key
GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Start the backend server:
```bash
npm start
```

### 3. Run Safety Gate Verification
Run the deterministic safety sanitizer suite without needing an external database or AI call:
```bash
node backend/verify-safety.js
```
All 4 deterministic assertions (`Pregnancy Teratogen Block`, `Allergy Filter Block`, `Combined Pregnancy + Multi-Allergy Filter`, and `Unfiltered Pass-Through`) exit with status `0` when passing.

### 4. Frontend Access
Serve `frontend/` over HTTP (e.g., VS Code Live Server or `npx serve frontend`) or open `frontend/index.html` while pointed to your running backend URL (`API_BASE_URL` in `frontend/script.js`).

---

## License

This project is released under the terms specified in [LICENSE](LICENSE).
