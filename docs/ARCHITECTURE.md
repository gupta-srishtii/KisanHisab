# KisanHisab Architecture

KisanHisab is a zero-secret-key React + TypeScript Single Page Application paired with a lightweight zero-dependency Node 20 / Vercel Serverless API (`/api/health`, `/api/tts`, `/api/sales`) on port `3000`.

---

## 1. File-by-File Module Map

### Root, Backend & Serverless Configuration
- `Dockerfile` — 2-stage `node:20-alpine` build: builds `dist/` in Stage 1 and runs `node server/index.js` on port `3000` in Stage 2.
- `docker-compose.yml` — Builds `.` and binds `"3000:3000"` with zero `.env` requirements.
- `server/index.js` — Pure Node 20 HTTP server (`http`, `fs`, `path`, `url`) serving `dist/` with MIME types & SPA fallback, `GET /api/health`, `GET /api/tts`, and `GET/PUT /api/sales?phone=` backed by `data/sales.json`.
- `server/ttsHelper.js` — Shared 9-language TTS helper calling Google Translate TTS MP3 synthesis with browser headers (zero API keys).
- `server/phoneValidation.js` — Shared Indian mobile validator (`6–9` prefix, junk/sequential dummy number rejection).
- `api/tts.js`, `api/health.js` & `vercel.json` — Vercel serverless endpoints for `/api/tts` and `/api/health` plus SPA fallback rewrites.
- `.dockerignore` & `.gitignore` — Excludes `node_modules`, `dist`, `data`, `.git`, `.env*`, and OS/editor temp files.
- `vite.config.ts` — Binds Vite dev and preview servers to `0.0.0.0:3000` and includes lightweight dev middleware for `/api/health` and `/api/tts`.
- `tailwind.config.js`, `postcss.config.js`, `tsconfig*.json`, `index.html`.

### Application Source (`src/`)
- `src/main.tsx` & `src/App.tsx` — Entry point, fullscreen splash/onboarding gate, responsive mobile-to-desktop shell (`max-w-5xl` on `md:`+), theme wiring, and modal orchestration.
- `src/types/sale.ts` — Core `Sale`, `SaleDeductions`, `SaleUnit`, `SaleStatus`, `AppLanguage`, `AppTab`, and `AppTheme` TypeScript definitions.
- `src/data/sampleSales.ts` — Optional realistic Indian mandi sample sales (loaded only if explicitly requested in Profile).
- `src/store/salesStore.ts` — Reactive `useSyncExternalStore`-backed offline-first store scoped by phone number in `localStorage` with background `/api/sales?phone=` synchronization and `theme`/`autoSpeak` preferences.
- `src/i18n/translations.ts`, `src/i18n/phase3Translations.ts` & `src/i18n/emptyStateTranslations.ts` — Full 9-language UI strings, empty states, Profile controls, voice status copy, and phone validation errors.
- `src/utils/phoneValidation.ts` — Strict `validateIndianMobile()` & `XXXXX XXXXX` visual formatter matching backend rules.
- `src/utils/calculations.ts` — Pure math engine (`calculateSaleTotals`, `buildConfirmationSummary`, `formatINRPlain`).
- `src/utils/speech.ts` — Browser Web Speech API (`SpeechRecognition`) + sequential `/api/tts` native-language MP3 chunk playback with cancellation and strict regional-only offline fallback (`useIsSpeaking`, `speakText`, `stopSpeaking`).
- `src/utils/voiceParser.ts` — Natural Hindi/Hinglish/English/regional parser for crops, spoken Hindi number words, Indic numerals, deductions, dates, voice confirmations, and field corrections.
- `src/utils/voiceQA.ts` — Question vs. sale intent detector (`detectVoiceIntent`) and offline ledger Q&A engine (`answerVoiceQuestion`).
- `src/utils/slipOcr.ts` — `tesseract.js` in-browser OCR runner, receipt field parser, and HTML canvas Sample Mandi Slip generator.

### UI Components (`src/components/`)
- `SplashIntro.tsx` — 2.5s parting crop-leaf sunrise intro with tap-to-skip.
- `OnboardingFlow.tsx` — First-launch 2-step flow: 9-language picker + `+91` 10-digit mobile login.
- `LanguagePickerModal.tsx` & `TopBar.tsx` — Compact top header and 9-language switcher modal.
- `BottomNav.tsx` — 4-tab navigation bar (`Home`, `Sales`, `History`, `Profile`).
- `HomeScreen.tsx` — Hero pulsing mic button, live `Total Sales` & `Pending` summary cards, and 2×2 action tiles.
- `VoiceSaleModal.tsx` — Unified **Record Sale | Ask Hisaab** voice wizard (Speak, Missing Detail follow-up, 3-row Receipt Confirmation, Q&A Answer card).
- `SalesScreen.tsx` — Speak Sale hero button, collapsible Manual Entry form, and resumable Saved Drafts.
- `PaymentModal.tsx` — Prioritized payment tracker with voice/numeric received input and Paid / Partial / Mismatch comparison.
- `HistoryScreen.tsx` & `SaleDetailModal.tsx` — Search bar, status/crop/date filters, spoken read-back, payment update, inline edit, and delete confirmation.
- `SlipModal.tsx` — Camera/gallery upload, Sample Mandi Slip generator, OCR progress, field verification, and side-by-side Saved vs. Slip comparison.
- `ProfileScreen.tsx` — Logged-in phone display, language picker trigger, Reset Sample Data, and Log Out.
- `CalculationCard.tsx` & `BrandMark.tsx` — Shared step-by-step calculation breakdown card and SVG brand mark.

---

## 2. `Sale` Data Model (`src/types/sale.ts`)

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique sale identifier (`sale-...`) |
| `crop` | `string` | Canonical crop key (e.g., `Gehun`, `Dhaan`, `Sarson`, `Chana`) |
| `quantity` | `number` | Numeric weight sold |
| `unit` | `'quintal' \| 'kg'` | Weight unit |
| `ratePerUnit` | `number` | Price per unit in INR |
| `saleDate` | `string` | ISO date (`YYYY-MM-DD`) |
| `buyerOrMandi` | `string` | Mandi yard or trader name |
| `deductions` | `SaleDeductions` | `{ transport, labour, commission, other }` in INR |
| `totalSaleValue` | `number` | `Math.round(quantity * ratePerUnit)` |
| `totalDeductions` | `number` | Sum of all 4 deduction categories |
| `expectedPayment` | `number` | `Math.max(0, totalSaleValue - totalDeductions)` |
| `actualReceived` | `number` | Cash/payment actually received in INR |
| `status` | `'paid' \| 'partial' \| 'pending' \| 'mismatch' \| 'draft'` | Settlement state |
| `rawTranscript` | `string` | Original spoken/scanned note |

---

## 3. Voice (STT + 9-Language TTS) & Parser Pipeline

1. **Speech-to-Text (`src/utils/speech.ts`)**: Uses `SpeechRecognition || webkitSpeechRecognition` configured to the active regional BCP-47 locale (`hi-IN` for Hindi & Hinglish, `en-IN`, `pa-IN`, `mr-IN`, `gu-IN`, `ta-IN`, `te-IN`, `bn-IN`).
2. **Intent Routing (`src/utils/voiceQA.ts`)**: `detectVoiceIntent()` checks incoming transcripts for question markers/interrogatives (`kitni`, `baaki`, `pichli baar`, `last`, `total`, `?`, etc.) to route seamlessly between **Ask Hisaab** Q&A and **Record Sale** extraction.
3. **Deterministic Parsing (`src/utils/voiceParser.ts`)**: Converts Indic digits (`०-९`, `੦-੯`, etc.) and spoken Hindi number words (`bees`, `do hazaar chaar sau`, `ek hazaar`) into numbers, extracts deductions and received amounts first so spans never collide with quantity or rate, and leaves missing required fields (`crop`, `quantity`, `ratePerUnit`) unset for targeted follow-ups.
4. **Zero-Key Native Text-to-Speech (`src/utils/speech.ts` + `/api/tts`)**:
   - Splits speech cleanly on sentence boundaries into <= 160-character chunks and plays native `audio/mpeg` streams sequentially via `/api/tts` (Node 20 server, Vite dev middleware, or Vercel serverless functions).
   - For **Hinglish**, always routes **Devanagari Hindi** text to `/api/tts?lang=hi` so it speaks clear Hindi instead of accented English.
   - Tracks playback sessions and revokes object URLs immediately on close, mute, or new speech so audio never overlaps.
   - If `/api/tts` fails offline, falls back to `window.speechSynthesis` strictly when a matching regional language voice exists (never assigning an English voice to non-English Indian text).

---

## 4. `tesseract.js` Slip OCR Pipeline (`src/utils/slipOcr.ts`)

1. Accepts a camera/gallery image `File` or an HTML `<canvas>`-generated Sample Mandi Slip data URL.
2. Runs an in-browser `tesseract.js` worker (`eng`), streaming progress (`0–100%`) to `SlipModal.tsx`.
3. `parseSlipOcrText()` extracts `crop`, `quantity`, `unit`, `ratePerUnit`, `deductions`, and `actualReceived`. Unreadable fields remain `null` and are visually flagged for voice or manual entry before saving or comparing side-by-side with an existing sale.

---

## 5. Offline-First Persistence & Deployment

- **Client + Optional Backend Sync**: Sales (`kisanhisab_sales_<phone>`), active language (`kisanhisab_language_v1`), farmer name, onboarding flag, dark theme (`kisanhisab_theme_v1`), and auto-speak toggle (`kisanhisab_autospeak_v1`) persist locally in `localStorage`. When running the Docker Node 20 backend, `GET/PUT /api/sales?phone=` syncs verified user ledgers to `data/sales.json` in the background.
- **Docker + Node 20 / Vercel**: `docker compose up --build` builds static assets and runs `node server/index.js` on port `3000` with zero secret keys; Vercel deployments serve static `dist/` plus `api/tts.js` and `api/health.js`.
