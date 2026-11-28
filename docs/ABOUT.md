# About KisanHisab

**KisanHisab — Har Bikri Ka Sahi Hisaab** is a voice-first crop-sale ledger built for Indian farmers so every mandi sale, deduction, and pending payment is accurately tracked in seconds.

## The Mandi Payment Problem

Across Indian agricultural mandis, small and marginal farmers typically:
- Negotiate crop weight and per-quintal rate verbally at the mandi yard.
- Have multiple deductions—transport (*bhada*), unloading/weighing labour (*palledari/hamali*), and agent commission (*arhat*)—subtracted informally from their gross sale value.
- Receive partial cash upfront while the remaining balance arrives days or weeks later.
- Rely on crumpled paper *parchis* or memory, making it hard to verify whether the final payout matches what was promised.

Existing accounting or spreadsheet apps fail these farmers because they require fluent English/typing, use complex banking terms, and break down in low-connectivity rural environments.

## Target User Profile

- **Primary Users**: Indian farmers with minimal reading skills or limited comfort with keyboards and financial jargon.
- **Environment**: Outdoor mandi yards, tractors, and rural homes on budget Android smartphones—often with intermittent internet.
- **Design Principles**:
  - Huge tap targets (`min 48px–64px`) and high-contrast earthy colors (harvest green, warm cream, golden amber).
  - Voice-first input with instant spoken read-back in the farmer's own language.
  - Zero banking/accounting jargon—plain everyday terms like *Total*, *Deductions*, and *You Should Get*.

## Key User Journeys

1. **First-Launch Setup**: Farmer watches a brief parting-leaf sunrise splash, taps their native language from 9 Indian languages (hearing a friendly spoken welcome), and enters a 10-digit mobile number (`+91`) with no passwords or OTP friction.
2. **Voice Sale Recording**: Farmer taps the pulsing green microphone on Home and speaks naturally (e.g., *"Maine 20 quintal gehun 2400 rupaye per quintal becha aur transport ke 1000 rupaye kaate gaye"*). KisanHisab parses the details, asks only for any missing required field, reads the 3-row receipt aloud, and saves after confirmation.
3. **Ask Hisaab (Voice Q&A)**: From the same Home mic button (or the **Ask Hisaab** pill), the farmer asks *"Meri total bikri kitni hui?"* or *"Kitna paisa baaki hai?"* and immediately sees and hears the answer.
4. **Expected vs. Actual Payment Tracking**: Farmer opens **View Payments**, selects a pending/partial sale, enters or speaks the cash received, and sees whether the account is settled, partially pending, or has a difference to check with the mandi.
5. **Mandi Slip Verification**: Farmer photographs or uploads a mandi *parchi* (or tests the one-click **Sample Mandi Slip**), reviews the `tesseract.js` OCR fields, and compares them side-by-side against their saved sale.

## Strict Product Guardrails

1. **Never Invent or Guess Numbers**: If `crop`, `quantity`, or `ratePerUnit` is missing from speech or unreadable on a scanned slip, KisanHisab leaves the field blank, highlights it clearly, and asks the farmer to provide only that missing value.
2. **Explicit Confirmation Before Saving**: No spoken sale or edited record is persisted as a confirmed transaction until the farmer confirms the itemized calculation visually or by voice.
3. **Neutral Difference Messaging**: When `actualReceived` or a scanned slip differs from `expectedPayment`, the app reports the exact `₹` difference neutrally (*"Check with buyer/mandi"*), never labeling any party with accusations like *"fraud"*, *"scam"*, or *"illegal"*.
4. **No Fake Bank/UPI APIs**: All records, payments, and OCR checks operate transparently on client-side `localStorage` without simulated payment gateways or bank verification claims.
