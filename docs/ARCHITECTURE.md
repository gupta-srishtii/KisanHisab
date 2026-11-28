# KisanHisab Architecture

KisanHisab is a 100% client-side, zero-secret-key React + TypeScript Single Page Application built with Vite and served in production via Nginx on port `3000`.

---

## 1. File-by-File Module Map

### Root & Container Configuration
- `Dockerfile` — 2-stage build: `node:20-alpine` builds `dist/`; `nginx:alpine` serves static files on port `3000`.
- `docker-compose.yml` — Builds `.` and binds `"3000:3000"` with zero `.env` requirements.
- `nginx.conf` — Configures Nginx on port `3000` with immutable asset caching and `try_files $uri $uri/ /index.html;` SPA fallback.
- `.dockerignore` & `.gitignore` — Excludes `node_modules`, `dist`, `.git`, `.env*`, and OS/editor temp files.
- `vite.config.ts` — Binds Vite dev and preview servers to `0.0.0.0:3000`.
- `tailwind.config.js`, `postcss.config.js`, `tsconfig*.json`, `index.html`.

### Application Source (`src/`)
- `src/main.tsx` & `src/App.tsx` — Entry point, splash/onboarding gate, 4-tab layout, and modal orchestration.
- `src/types/sale.ts` — Core `Sale`, `SaleDeductions`, `SaleUnit`, `SaleStatus`, `AppLanguage`, and `AppTab` TypeScript definitions.
- `src/data/sampleSales.ts` — 4 pre-seeded realistic Indian mandi sales (*Gehun - Paid*, *Dhaan - Partial*, *Sarson - Pending*, *Chana - Mismatch*).
- `src/store/salesStore.ts` — Reactive `useSyncExternalStore`-backed `localStorage` store (`saveSale`, `updatePayment`, `deleteSale`, `resetSampleData`, `completeOnboarding`, `logout`, `setLanguage`).
- `src/i18n/translations.ts` & `src/i18n/phase3Translations.ts` — Full 9-language UI strings, crop names, and native-script TTS prompts.
- `src/utils/calculations.ts` — Pure math engine (`calculateSaleTotals`, `buildConfirmationSummary`, `formatINRPlain`).
- `src/utils/speech.ts` — Browser Web Speech API (`SpeechRecognition`) and `speechSynthesis` voice caching & regional voice selection.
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
4. **Regional Text-to-Speech (`src/utils/speech.ts`)**:
   - Caches `window.speechSynthesis.getVoices()` and refreshes on `voiceschanged`.
   - Scores exact regional locale matches (`*-IN`) preferring Google/Microsoft natural voices, then prefix matches.
   - For **Hinglish**, always passes **Devanagari Hindi** text with a `hi-IN` voice so summaries are spoken naturally instead of in an English accent.
   - If the host OS lacks a specific regional voice (e.g., Punjabi/Gujarati on desktop Windows), falls back cleanly to `hi-IN` or `en-IN` and surfaces a subtle one-line notice.

---

## 4. `tesseract.js` Slip OCR Pipeline (`src/utils/slipOcr.ts`)

1. Accepts a camera/gallery image `File` or an HTML `<canvas>`-generated Sample Mandi Slip data URL.
2. Runs an in-browser `tesseract.js` worker (`eng`), streaming progress (`0–100%`) to `SlipModal.tsx`.
3. `parseSlipOcrText()` extracts `crop`, `quantity`, `unit`, `ratePerUnit`, `deductions`, and `actualReceived`. Unreadable fields remain `null` and are visually flagged for voice or manual entry before saving or comparing side-by-side with an existing sale.

---

## 5. `localStorage` & Docker Deployment

- **Client Persistence**: Sales (`kisanhisab_sales_v1`), active language (`kisanhisab_language_v1`), phone number (`kisanhisab_phone_v1`), and onboarding flag (`kisanhisab_onboarding_done_v1`) persist locally in `localStorage`. Sample sales seed only when `kisanhisab_sales_v1` is absent.
- **Docker + Nginx**: `docker compose up --build` compiles static assets in `node:20-alpine` and serves them via `nginx:alpine` on port `3000` in under a second with zero environment variables or external API dependencies.
