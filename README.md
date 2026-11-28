# KisanHisab — Har Bikri Ka Sahi Hisaab

Voice-first crop-sale ledger built for Indian farmers with minimal reading experience. Farmers speak naturally in 9 Indian languages to record mandi sales, ask questions about their ledger, scan mandi payment slips, and track expected vs. actual payments offline.

## Quick Start (Docker — 1 Command)

```bash
docker compose up --build
```

App is immediately live at **http://localhost:3000**.

## Local Development (Without Docker)

```bash
npm install
npm run dev
```

App runs at **http://localhost:3000**.

## Zero Secret Keys Required

KisanHisab starts and runs completely offline with **no `.env` file and zero paid API keys**. Speech capture, OCR slip scanning, spoken summaries, and ledger storage run locally in the browser using the Web Speech API, `tesseract.js`, `speechSynthesis`, and `localStorage`.

## Core Features

- **Voice Sale Recording**: Live speech recognition (`hi-IN`, `en-IN`, `pa-IN`, `mr-IN`, `gu-IN`, `ta-IN`, `te-IN`, `bn-IN`), natural Hindi/Hinglish/English parsing, targeted follow-ups without guessing missing fields, and spoken confirmation before saving.
- **Voice Questions & Answers (Ask Hisaab)**: Auto-detects questions vs. new sales from the Home mic button—answers total sales, expected payments, total deductions, last crop price, and pending payments both visually and aloud.
- **Expected vs. Actual Payment Tracking**: Record actual cash/payment received by voice or keypad, compare against expected totals, and spot partial balances or differences to verify with the mandi.
- **History Search, Filters & Detail View**: Search by crop/mandi/amount, filter by status, crop, and date range, listen to any sale aloud, update payments, edit records, or delete with confirmation.
- **Slip OCR Scanner**: Capture a photo, upload a slip, or generate a **Sample Mandi Slip** via HTML canvas, extract fields with in-browser `tesseract.js` OCR, and compare against a saved sale or save as a new sale.
- **9 Languages + Simple Onboarding**: Native-script UI & TTS across Hindi, Hinglish (Devanagari Hindi TTS), English, Punjabi, Marathi, Gujarati, Tamil, Telugu, and Bengali, plus simple `+91` phone onboarding.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS + Lucide Icons
- `tesseract.js` (in-browser OCR)
- Web Speech API (`SpeechRecognition` + `speechSynthesis`) & `localStorage`
- Docker + Docker Compose (port `3000`)
