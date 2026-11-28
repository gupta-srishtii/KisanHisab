export type PhoneValidationCode =
  | 'ok'
  | 'incomplete'
  | 'invalid_prefix'
  | 'dummy_number';

export interface PhoneValidationResult {
  valid: boolean;
  digits: string;
  code: PhoneValidationCode;
}

const KNOWN_DUMMY_NUMBERS = new Set<string>([
  '9876543210',
  '6789012345',
  '7890123456',
  '8901234567',
  '9012345678',
  '9999988888',
  '9876501234',
  '6543210987',
  '7654321098',
  '8765432109',
]);

/**
 * Strips non-digits and handles pasted +91 or leading 0 prefixes.
 */
export function normalizeIndianMobileDigits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

/**
 * Formats 10 raw digits visually as XXXXX XXXXX.
 */
export function formatIndianMobileDisplay(digits: string): string {
  const clean = normalizeIndianMobileDigits(digits);
  if (clean.length <= 5) return clean;
  return `${clean.slice(0, 5)} ${clean.slice(5)}`;
}

function hasSequentialRun(digits: string): boolean {
  let asc = 1;
  let desc = 1;
  let modAsc = 1;
  let modDesc = 1;

  for (let i = 1; i < digits.length; i += 1) {
    const prev = Number(digits[i - 1]);
    const curr = Number(digits[i]);
    asc = curr === prev + 1 ? asc + 1 : 1;
    desc = curr === prev - 1 ? desc + 1 : 1;
    modAsc = (prev + 1) % 10 === curr ? modAsc + 1 : 1;
    modDesc = (prev + 9) % 10 === curr ? modDesc + 1 : 1;
    if (asc >= 6 || desc >= 6 || modAsc >= 6 || modDesc >= 6) {
      return true;
    }
  }

  return false;
}

/**
 * Validates genuine Indian 10-digit mobile numbers starting with 6-9 and blocks dummy patterns.
 */
export function validateIndianMobile(raw: string): PhoneValidationResult {
  const digits = normalizeIndianMobileDigits(raw);

  if (digits.length > 0 && !/^[6-9]/.test(digits)) {
    return { valid: false, digits, code: 'invalid_prefix' };
  }

  if (digits.length < 10) {
    return { valid: false, digits, code: 'incomplete' };
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return { valid: false, digits, code: 'invalid_prefix' };
  }

  if (KNOWN_DUMMY_NUMBERS.has(digits) || /^(\d)\1{9}$/.test(digits)) {
    return { valid: false, digits, code: 'dummy_number' };
  }

  const freq = new Array<number>(10).fill(0);
  for (let i = 0; i < digits.length; i += 1) {
    const d = Number(digits[i]);
    freq[d] += 1;
    if (freq[d] >= 8) {
      return { valid: false, digits, code: 'dummy_number' };
    }
  }

  if (
    /^(\d\d)\1{4}$/.test(digits) ||
    /^(\d{5})\1$/.test(digits) ||
    /^(\d)\1{4}(\d)\2{4}$/.test(digits) ||
    hasSequentialRun(digits)
  ) {
    return { valid: false, digits, code: 'dummy_number' };
  }

  return { valid: true, digits, code: 'ok' };
}
