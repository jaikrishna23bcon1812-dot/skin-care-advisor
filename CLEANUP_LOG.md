# Dead-Code Cleanup Log (`CLEANUP_LOG.md`)

Executed during **Phase 1.5 (Dead-Code Cleanup)**. Every removed file and package dependency was first verified via grep across `backend/server.js`, `backend/routes/auth.js`, `backend/routes/analysis.js`, `frontend/index.html`, `frontend/script.js`, and `frontend/sw.js` to confirm zero active imports or mounts.

---

## 1. Deleted Legacy Backend Files

| Deleted File | Grep Evidence (`backend/server.js`, active routes, `frontend/script.js`, `index.html`, `sw.js`) | Reason |
| :--- | :--- | :--- |
| `backend/routes/community.js` | 0 matches in `server.js`, `auth.js`, `analysis.js`, `script.js`, `index.html`. Note: `script.js` line 2555 calls `/api/community/posts/:id/like`, which is handled directly in `server.js` (preserved). | Unmounted legacy route |
| `backend/routes/comparison.js` | 0 matches in `server.js`, active routes, `script.js`, `index.html`, `sw.js` | Unmounted legacy route (superseded by `/api/auth/sync` progress photos) |
| `backend/routes/progress.js` | 0 matches in `server.js`, active routes, `script.js`, `index.html`, `sw.js` | Unmounted legacy route (superseded by `/api/auth/sync` + `/api/insights`) |
| `backend/routes/reminder.js` | 0 matches in `server.js`, active routes, `script.js`, `index.html`, `sw.js` | Unmounted legacy email reminder route (app uses browser Notification API + `sw.js` push handlers, kept intact) |
| `backend/models/Analysis.js` | Referenced only by deleted `backend/routes/progress.js` | Unused Mongoose model |
| `backend/models/Comparison.js` | Referenced only by deleted `backend/routes/comparison.js` | Unused Mongoose model |
| `backend/models/Post.js` | Referenced only by deleted `backend/routes/community.js` | Unused Mongoose model |
| `backend/models/Progress.js` | Referenced only by deleted `backend/routes/progress.js` | Unused Mongoose model |
| `backend/utils/emailService.js` | Referenced only by deleted `backend/routes/reminder.js` and `reminderScheduler.js` | Unused Nodemailer helper |
| `backend/utils/reminderScheduler.js` | 0 matches across `server.js`, active routes, and frontend | Unused `node-cron` background job |

---

## 2. Removed Unused Dependencies (`backend/package.json`)

| Package | Grep Evidence | Reason |
| :--- | :--- | :--- |
| `@google/generative-ai` | 0 imports in `backend/` (`analysis.js` calls Groq Llama 3.3 / OpenRouter over `fetch`) | Unused legacy Gemini SDK |
| `nodemailer` | Imported only in deleted `backend/utils/emailService.js` | Unused email dependency |
| `node-cron` | Imported only in deleted `backend/utils/reminderScheduler.js` | Unused cron dependency |

---

## 3. Preserved Active Files & Hooks

- `backend/routes/auth.js` (JWT auth, Google OAuth, hardened `/api/auth/sync`, `/api/auth/streak`, GDPR export & account wipe)
- `backend/routes/analysis.js` (Groq Llama 3.3 routine & vision generation + `enforceSafetySanitizer()`)
- `backend/routes/insights.js` (new `POST /api/insights` deterministic metrics + Groq Llama 3.3 + rule-based fallback)
- `backend/verify-safety.js` (4/4 deterministic Safety Gate verification suite)
- `backend/server.js` (`/health`, `/api/health`, `/api/community/posts/:id/like`, CORS, helmet, rate limits, JSON 404 & global error handler)
