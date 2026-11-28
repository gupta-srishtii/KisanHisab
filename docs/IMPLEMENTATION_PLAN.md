# KisanHisab Implementation & Production Plan

## Part 1: Hackathon Execution Summary (Phases 1–4)

### Phase 1 — Foundation, Splash & Multilingual Home Shell
- **Built**: Vite + React + TypeScript + Tailwind CSS project on port `3000`, `Sale` TypeScript model, 4 realistic pre-seeded Indian mandi sample records (`Gehun`, `Dhaan`, `Sarson`, `Chana`), `localStorage` reactive store, 2.5s parting-leaf sunrise `SplashIntro`, Home hero layout, and 4-tab `BottomNav`.
- **Verified**: Zero-key offline startup, INR formatting (`en-IN`), and clean TypeScript compilation (`tsc -b && vite build`).

### Phase 2 — Voice Sale Flow, Regional TTS & Onboarding Simplification
- **Built**: `src/vite-env.d.ts`, `src/utils/speech.ts` (Web Speech STT + cached `speechSynthesis` voice matching across 9 Indian languages with Devanagari Hindi TTS for Hinglish), `src/utils/voiceParser.ts` (spoken Hindi numbers + Indic numerals + targeted missing-field follow-ups + voice confirmations/corrections), `src/utils/calculations.ts`, 2-step `OnboardingFlow` (9-language picker + `+91` 10-digit login), 3-screen `VoiceSaleModal`, and collapsible manual entry with saved drafts in `SalesScreen`.
- **Verified**: End-to-end voice/text parsing, targeted follow-ups without guessing numbers, and clean `npm run build`.

### Phase 3 — Voice Q&A, Payment Tracking, History CRUD & Slip OCR
- **Built**:
  - `src/utils/voiceQA.ts` + **Record Sale | Ask Hisaab** mode switcher and auto-intent detection in `VoiceSaleModal` (supports total sales, expected payment, total deductions, last crop price, and pending payments visually and aloud).
  - `PaymentModal` wired to Home **View Payments** and `SaleDetailModal` for voice/numeric received-amount entry and neutral Paid / Partial / Mismatch comparison.
  - Full `HistoryScreen` search + status/crop/date filters and `SaleDetailModal` with Listen, Update Payment, Edit Sale, and Delete confirmation.
  - `src/utils/slipOcr.ts` + `SlipModal` using in-browser `tesseract.js` OCR, camera/gallery upload, one-click HTML canvas Sample Mandi Slip generator, unreadable-field warnings, and side-by-side Saved vs. Slip comparison.
- **Verified**: `npm run build` (`tsc -b && vite build`) passed with 0 errors across 1,680 modules.

### Phase 4 — Docker Hardening & Repository Hygiene
- **Built**: Added `.dockerignore`, `nginx.conf` (port `3000`, SPA fallback), and 2-stage `Dockerfile` (`node:20-alpine` builder + `nginx:alpine` runtime); verified zero hardcoded secrets, zero `.env` files, clean `git ls-files`, and structured `docs/` documentation.
- **Verified**: `npm run build` exited `0` cleanly.

---

## Part 2: Post-Hackathon Production Plan

### 1. Real-World Mandi Pilot (50–100 Farmers)
- **Target Cohort**: Partner with 1–2 FPOs (Farmer Producer Organizations) across Madhya Pradesh (wheat/gram) and Punjab/Maharashtra (paddy/onion) with 50–100 active farmers over a 4-week harvest window.
- **Field Onboarding**: Conduct one 5-minute assisted walkthrough per farmer at the mandi gate or village collection center; verify tap target comfort, regional voice clarity, and *parchi* photo lighting conditions.
- **Offline Sync Add-on**: Pair existing `localStorage` with IndexedDB + optional encrypted cloud backup keyed by phone OTP when mobile data is available, ensuring zero data loss if a phone is reset.

### 2. Voice Recognition Upgrade (Wispr Flow API + Browser Fallback)
- **Why Upgrade**: Standard browser `SpeechRecognition` degrades in loud, windy mandi auctions, struggles with code-switched rural dialects (Malwi, Bundeli, Punjabi-Hindi mixes), and is unavailable on some iOS/WebView browsers.
- **Hybrid Architecture**:
  - Primary (when online & configured via `VITE_WISPR_API_KEY` through a lightweight backend proxy so keys stay server-side): Stream audio chunks to the **Wispr Flow Voice Interface API** for noise-robust Hindi/regional transcription and punctuation.
  - Automatic Fallback: Seamlessly drop back to browser-native `SpeechRecognition` and the manual/chip inputs whenever offline or unconfigured—preserving the zero-lock-in offline guarantee.

### 3. Cost, Risk & Reliability Mitigations
| Risk | Mitigation |
|---|---|
| High background noise in mandis | Noise-suppressed Wispr Flow streaming + immediate visual & spoken read-back before any save |
| Regional TTS voice missing on budget Android OS | Cached voice matching with automatic `hi-IN` / `en-IN` Indian fallback and optional pre-bundled lightweight audio prompts |
| Crumpled / handwritten *parchis* failing OCR | Highlight unreadable fields explicitly without guessing; allow instant 1-tap voice fill per missing field |
| Paid speech/cloud API cost growth | Keep deterministic local parser (`voiceParser.ts` / `voiceQA.ts`) and client-side `tesseract.js` free on-device; route only raw audio STT through server quota caps |

### 4. Pilot Success Metrics
- **Time-to-Record**: Median sale capture under **25 seconds** from tapping the Home mic to confirmed save.
- **First-Pass Parse Accuracy**: **≥ 85%** correct extraction of crop, quantity, rate, and deductions without manual typing.
- **Payment Reconciliation**: **≥ 70%** of participating farmers update at least one partial/pending payout within 7 days of sale.
- **Weekly Retention**: **≥ 60%** of pilot farmers logging 2+ sales or balance checks across consecutive mandi visits.
