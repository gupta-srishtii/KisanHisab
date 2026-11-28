import { createWorker } from 'tesseract.js';
import type { SaleDeductions, SaleUnit } from '../types/sale';
import { extractCrop, normalizeNumberWords } from './voiceParser';

export type SlipMissingField = 'crop' | 'quantity' | 'ratePerUnit' | 'actualReceived';

export interface SlipExtractedData {
  crop: string | null;
  quantity: number | null;
  unit: SaleUnit;
  ratePerUnit: number | null;
  buyerOrMandi: string;
  deductions: SaleDeductions;
  actualReceived: number | null;
  rawText: string;
  unreadableFields: SlipMissingField[];
}

/**
 * Generates a realistic, high-contrast Indian mandi slip receipt image on an HTML canvas
 * so desktop users and judges can test the full OCR + confirmation flow in one click.
 */
export function generateSampleMandiSlipDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 860;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Paper background
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle receipt border
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  // Header
  ctx.fillStyle = '#14532D';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEHORE KRISHI MANDI', 360, 92);

  ctx.fillStyle = '#44403C';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('MANDI PARCHI / SALE SLIP', 360, 134);

  // Divider
  ctx.strokeStyle = '#78716C';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, 162);
  ctx.lineTo(664, 162);
  ctx.stroke();

  // Receipt rows
  const rows: Array<[string, string, boolean?]> = [
    ['Mandi / Buyer:', 'Sehore Mandi', false],
    ['Crop:', 'Wheat (Gehun)', false],
    ['Quantity:', '20 Quintal', false],
    ['Rate:', 'Rs 2450 per Quintal', false],
    ['Total Value:', 'Rs 49000', false],
    ['Transport:', 'Rs 1000', false],
    ['Labour:', 'Rs 500', false],
    ['Commission:', 'Rs 0', false],
    ['Net Payable:', 'Rs 47500', true],
    ['Paid Amount:', 'Rs 47500', true],
  ];

  let y = 225;
  for (const [label, value, bold] of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = bold ? '#14532D' : '#292524';
    ctx.font = bold ? 'bold 28px Arial, sans-serif' : '26px Arial, sans-serif';
    ctx.fillText(label, 64, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0C0A09';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText(value, 656, y);

    y += 58;
  }

  // Footer
  ctx.strokeStyle = '#78716C';
  ctx.beginPath();
  ctx.moveTo(56, 800);
  ctx.lineTo(664, 800);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#57534E';
  ctx.font = '20px Arial, sans-serif';
  ctx.fillText('Verified Mandi Receipt', 360, 825);

  return canvas.toDataURL('image/png');
}

function matchLineNumber(text: string, regexes: RegExp[]): number | null {
  for (const regex of regexes) {
    const match = regex.exec(text);
    if (match?.[1]) {
      const cleaned = match[1].replace(/,/g, '');
      const val = Number(cleaned);
      if (Number.isFinite(val) && val >= 0) {
        return Math.round(val);
      }
    }
  }
  return null;
}

export function parseSlipOcrText(rawText: string): SlipExtractedData {
  const normalized = normalizeNumberWords(rawText);

  const crop = extractCrop(normalized) ?? null;

  let quantity: number | null = null;
  let unit: SaleUnit = 'quintal';

  const qtyMatch = normalized.match(
    /(?:quantity|qty|weight|wajan|matra|वजन|मात्रा)?\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(quintal|kwintal|qtl|kg|kilo|क्विंटल|किलो)\b/i
  );
  if (qtyMatch?.[1]) {
    const q = Number(qtyMatch[1]);
    if (Number.isFinite(q) && q > 0) {
      quantity = q;
      const u = qtyMatch[2].toLowerCase();
      unit = u.startsWith('k') && !u.startsWith('kw') ? 'kg' : 'quintal';
    }
  } else {
    const qtyLine = matchLineNumber(normalized, [
      /(?:quantity|qty|weight|wajan)\s*[:\-]\s*(\d+(?:\.\d+)?)/i,
    ]);
    if (qtyLine !== null && qtyLine > 0) {
      quantity = qtyLine;
    }
  }

  const ratePerUnit = matchLineNumber(normalized, [
    /(?:rate|bhav|price|dar)\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d+(?:,\d+)*)/i,
    /(?:rs\.?|₹)\s*(\d+(?:,\d+)*)\s*(?:per|\/)\s*(?:quintal|qtl|kg)/i,
  ]);

  const transport =
    matchLineNumber(normalized, [
      /(?:transport|bhada|gadi|kiraya)\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d+(?:,\d+)*)/i,
    ]) ?? 0;

  const labour =
    matchLineNumber(normalized, [
      /(?:labour|labor|majdoori|hamali|palledari)\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d+(?:,\d+)*)/i,
    ]) ?? 0;

  const commission =
    matchLineNumber(normalized, [
      /(?:commission|arhat|dalali)\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d+(?:,\d+)*)/i,
    ]) ?? 0;

  const other =
    matchLineNumber(normalized, [
      /(?:other|kharcha|katoti)\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d+(?:,\d+)*)/i,
    ]) ?? 0;

  const actualReceived = matchLineNumber(normalized, [
    /(?:paid\s*amount|paid|received|cash\s*paid|mila)\s*[:\-]?\s*(?:rs\.?|₹)?\s*(\d+(?:,\d+)*)/i,
  ]);

  const mandiLine = normalized.match(/([a-zA-Z]+\s+mandi)\b/i);
  const buyerOrMandi = mandiLine?.[1]
    ? mandiLine[1].replace(/\b\w/g, (c) => c.toUpperCase())
    : '';

  const unreadableFields: SlipMissingField[] = [];
  if (!crop) unreadableFields.push('crop');
  if (!quantity || quantity <= 0) unreadableFields.push('quantity');
  if (!ratePerUnit || ratePerUnit <= 0) unreadableFields.push('ratePerUnit');
  if (actualReceived === null) unreadableFields.push('actualReceived');

  return {
    crop,
    quantity,
    unit,
    ratePerUnit,
    buyerOrMandi,
    deductions: { transport, labour, commission, other },
    actualReceived,
    rawText,
    unreadableFields,
  };
}

export async function runSlipOcr(
  imageSource: File | string,
  onProgress: (percent: number) => void
): Promise<SlipExtractedData> {
  onProgress(5);
  const worker = await createWorker('eng', 1, {
    logger: (info) => {
      if (info.status === 'recognizing text' && typeof info.progress === 'number') {
        onProgress(Math.max(10, Math.min(99, Math.round(info.progress * 100))));
      }
    },
  });

  try {
    const result = await worker.recognize(imageSource);
    onProgress(100);
    return parseSlipOcrText(result.data.text ?? '');
  } finally {
    await worker.terminate();
  }
}
