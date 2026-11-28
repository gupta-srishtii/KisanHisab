# KisanHisab — Har Bikri Ka Sahi Hisaab

Voice-first crop-sale ledger built for Indian farmers with minimal reading experience. Farmers speak naturally in Hindi, Hinglish, or English to record mandi sales, verify deductions step-by-step, and track pending payments offline.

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

KisanHisab starts and runs completely offline with **no `.env` file and zero paid API keys**. Voice capture, natural Hindi/Hinglish/English parsing, spoken confirmation, and ledger storage run locally in the browser using the Web Speech API, SpeechSynthesis, and `localStorage`.

## Core Features

- **Voice-First Crop Sale Capture**: Live speech recognition (`hi-IN` / `en-IN`), demo speech chip, and text-input fallback for unsupported browsers or noisy mandis.
- **Smart Hindi / Hinglish / English Parser**: Extracts crop, quantity, unit, rate, mandi/buyer, deductions (transport, labour, commission, other), and spoken Hindi number words without guessing missing required fields.
- **Targeted Follow-Ups & Spoken Confirmation**: Asks aloud for any missing required detail, reads back the full step-by-step calculation via `speechSynthesis`, and supports voice confirmation or voice/inline corrections before saving.
- **Manual Entry & Drafts Fallback**: Large-tap manual sale form with crop chips, live deduction math, and resumable drafts.
- **Multilingual UI & Live Ledger**: Instant switching across Hindi (Devanagari), Hinglish, and English with live Total Sales, Pending Payments, and colour-coded History cards.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS + Lucide Icons
- Browser Web Speech API (`SpeechRecognition` + `speechSynthesis`) & `localStorage`
- Docker + Docker Compose (port `3000`)
