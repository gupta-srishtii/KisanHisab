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

- **Cinematic Parting-Leaf Splash Intro**: Smooth 2.5-second opening animation revealing a golden-hour farm sunrise with tap-to-skip.
- **9-Language Onboarding & Simple Phone Login**: First-launch picker in native script (`हिन्दी`, `Hinglish`, `English`, `ਪੰਜਾਬੀ`, `मराठी`, `ગુજરાતી`, `தமிழ்`, `తెలుగు`, `বাংলা`) with spoken welcome greetings and `+91` 10-digit local login.
- **Voice Sale Recording & Spoken Confirmation**: Live Web Speech API capture (`hi-IN`, `en-IN`, `pa-IN`, `mr-IN`, `gu-IN`, `ta-IN`, `te-IN`, `bn-IN`), Hindi/Hinglish/English/regional number & crop parsing, targeted missing-field follow-ups, voice or inline corrections, and Devanagari Hindi TTS for Hinglish.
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

Serves the production Nginx bundle immediately at **http://localhost:3000**.

### Option 2: Local Development

```bash
npm install
npm run dev
```

Runs the Vite dev server at **http://localhost:3000**.

---

## Project File Structure

```text
KisanHisab/
├── docs/
│   ├── ABOUT.md                 # Farmer problem, user profile & product guardrails
│   ├── ARCHITECTURE.md          # File map, data model, STT/TTS, OCR & Docker setup
│   └── IMPLEMENTATION_PLAN.md   # Phase 1-4 summary & post-hackathon pilot roadmap
├── src/
│   ├── components/              # Splash, Onboarding, Home, VoiceSaleModal, Payment, History, Slip, Profile
│   ├── data/                    # Pre-seeded realistic Indian mandi sample sales
│   ├── i18n/                    # 9-language translations & native TTS/STT metadata
│   ├── store/                   # Reactive localStorage ledger store
│   ├── types/                   # TypeScript Sale & AppLanguage models
│   ├── utils/                   # Calculations, Web Speech STT/TTS, parser, voice Q&A & tesseract.js OCR
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── Dockerfile                   # 2-stage Node 20 builder + Nginx Alpine (port 3000)
├── docker-compose.yml           # Exposes 3000:3000 with zero env secrets
├── nginx.conf                   # SPA fallback + asset caching on port 3000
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
