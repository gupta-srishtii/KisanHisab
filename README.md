# KisanHisab — Har Bikri Ka Sahi Hisaab

Voice-first crop-sale ledger built for Indian farmers with minimal reading experience.

**Live Demo:** [https://kisan-hisab-steel.vercel.app/](https://kisan-hisab-steel.vercel.app/) *(Chrome or Edge recommended for live browser microphone capture)*

---

## About the Project

Millions of Indian farmers sell grain, oilseeds, and produce in local mandis through verbal deals and paper *parchis*. Transport, labour (*palledari/hamali*), and commission deductions are often subtracted verbally, and partial payments arrive days later—making it easy to lose track of how much money is actually owed.

KisanHisab is designed specifically for **low-literacy, voice-first farmers** who find spreadsheets and banking jargon intimidating:
- **Voice as the primary interface**: Speak naturally in Hindi, Hinglish, English, or regional Indian languages instead of typing into crowded tables.
- **Strict safety guardrails**:
  - **Never guesses numbers**: Missing crop, quantity, or rate triggers a polite, targeted question instead of inventing values.
  - **Always confirms before saving**: Reads the step-by-step math aloud and waits for explicit farmer confirmation.
  - **Neutral difference tracking**: Highlights payment or slip discrepancies calmly to verify with the buyer/mandi—never accuses anyone of fraud or scams.
  - **No fake bank integrations**: Tracks cash/mandi receipts locally without simulated UPI or bank APIs.

---

## Working Features

- **Cinematic Parting-Leaf Splash Intro**: Smooth ~2.4-second layered sunrise and parting-leaf opening animation.
- **9-Language Onboarding & Strict Indian Mobile Login**: First-launch picker in native script (`हिन्दी`, `Hinglish`, `English`, `ਪੰਜਾਬੀ`, `मराठी`, `ગુજરાતી`, `தமிழ்`, `తెలుగు`, `বাংলা`) with spoken welcome greetings, formatted `XXXXX XXXXX` `+91` input, and strict 10-digit (`6–9` prefix + anti-dummy pattern) validation.
- **Zero-Key Native 9-Language TTS + Voice Recording**: Live Web Speech API capture plus native-language MP3 speech synthesis via `/api/tts` (Node 20 backend, Vite dev middleware, and Vercel serverless functions), Devanagari Hindi voice output for Hinglish, animated listening/speaking wave indicators with Stop/Replay, and targeted missing-field follow-ups.
- **Responsive Phone, Tablet & Desktop UI + Dark Mode**: Edge-to-edge mobile layout with bottom navigation (`< 768px`), responsive `max-w-5xl` web layout with top-bar navigation (`md:`+), responsive modals, and persistent Warm Forest dark mode + optional Auto-Speak toggle in Profile.
- **Offline-First Sync (`localStorage` + Node Backend)**: Instant per-user `localStorage` persistence synchronized in the background with `/api/sales?phone=...` (`data/sales.json`) when running the Docker/Node backend.
- **Ask Hisaab (Voice Q&A)**: Auto-detects questions vs. new sales from the Home mic button and answers total sales, expected payments, total deductions, last crop price, and pending payments both on-screen and aloud.
- **Expected vs. Actual Payment Tracking**: Prioritizes pending, partial, and mismatch sales, lets farmers speak or type actual received amounts, and compares Paid / Partial / Differs from Expected.
- **Searchable, Filterable History**: Search by crop, mandi, or amount; filter by status, crop, and date (`All time` / `Last 7 days` / `Last 30 days`); listen to any record aloud; edit or delete with confirmation.
- **Payment Slip OCR Scanner (`tesseract.js`)**: Take a photo, upload an image, or click **Try Sample Mandi Slip** (HTML canvas receipt), extract fields via in-browser OCR, highlight unreadable fields without guessing, and compare side-by-side against a saved sale or save as new.
- **Manual Entry & Resumable Drafts**: Offline-friendly manual form with crop chips, unit toggle (`quintal` / `kg`), live deduction breakdown, and saved drafts.

---

## Quick Start

> **Zero Secret Keys Required:** KisanHisab starts and runs completely without a `.env` file or any paid API keys.

### Option 1: Docker (1 Command)

```bash
docker compose up --build
```

Runs the 2-stage Node 20 backend + production bundle on **http://localhost:3000** (`/api/health`, `/api/tts`, `/api/sales`).

### Option 2: Local Development

```bash
npm install
npm run dev
```

Runs the Vite dev server + `/api/tts` middleware at **http://localhost:3000**.

---

## Project File Structure

```text
KisanHisab/
├── api/                         # Vercel serverless functions (/api/tts, /api/health)
├── server/                      # Pure Node 20 backend (static dist/, /api/tts, /api/sales, validation)
├── docs/
│   ├── ABOUT.md                 # Farmer problem, user profile & product guardrails
│   ├── ARCHITECTURE.md          # File map, data model, STT/TTS, OCR & Docker setup
│   └── IMPLEMENTATION_PLAN.md   # Phase 1-4 summary & post-hackathon pilot roadmap
├── src/
│   ├── components/              # Splash, Onboarding, Home, VoiceSaleModal, Payment, History, Slip, Profile
│   ├── data/                    # Optional realistic Indian mandi sample sales
│   ├── i18n/                    # 9-language UI strings & empty/profile/validation copy
│   ├── store/                   # Offline-first localStorage + background /api/sales sync store
│   ├── styles/                  # Splash animation CSS keyframes
│   ├── types/                   # TypeScript Sale, AppLanguage & AppTheme models
│   ├── utils/                   # Calculations, phone validation, /api/tts audio & STT, parser, Q&A & OCR
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── Dockerfile                   # 2-stage Node 20 build running node server/index.js (port 3000)
├── docker-compose.yml           # Exposes 3000:3000 with zero env secrets
├── vercel.json                  # Vercel SPA + /api/* routing
├── .dockerignore
├── .gitignore
├── .env.example
├── package.json
└── vite.config.ts
```

---

## Documentation Index

- **[About KisanHisab](docs/ABOUT.md)** — Mandi problem context, target farmer profile, user journeys, and safety guardrails.
- **[System Architecture](docs/ARCHITECTURE.md)** — File-by-file module guide, `Sale` schema, STT/TTS 9-language pipeline, `tesseract.js` OCR flow, and Docker + Nginx setup.
- **[Implementation & Production Plan](docs/IMPLEMENTATION_PLAN.md)** — Phase 1–4 delivery log and post-hackathon pilot roadmap (including Wispr Flow API upgrade path).
