const KNOWN_DUMMY_NUMBERS = new Set([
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
 * Normalizes typed or pasted input into up to 10 digits, stripping +91 or leading 0 on pasted lengths.
 * @param {string} raw
 * @returns {string}
 */
export function normalizeIndianMobileDigits(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

/**
 * Checks whether 6+ consecutive digits form an ascending or descending sequence.
 * @param {string} digits
 * @returns {boolean}
 */
function hasSequentialRun(digits) {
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
 * Validates genuine Indian 10-digit mobile numbers and rejects dummy/junk patterns.
 * @param {string} raw
 * @returns {{ valid: boolean; digits: string; code: 'ok' | 'incomplete' | 'invalid_prefix' | 'dummy_number'; reason: string }}
 */
export function validateIndianMobile(raw) {
  const digits = normalizeIndianMobileDigits(raw);

  if (digits.length > 0 && !/^[6-9]/.test(digits)) {
    return {
      valid: false,
      digits,
      code: 'invalid_prefix',
      reason: 'Indian mobile number must start with 6, 7, 8, or 9.',
    };
  }

  if (digits.length < 10) {
    return {
      valid: false,
      digits,
      code: 'incomplete',
      reason: 'Enter a complete 10-digit Indian mobile number.',
    };
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      digits,
      code: 'invalid_prefix',
      reason: 'Indian mobile number must start with 6, 7, 8, or 9.',
    };
  }

  if (KNOWN_DUMMY_NUMBERS.has(digits)) {
    return {
      valid: false,
      digits,
      code: 'dummy_number',
      reason: 'Dummy or test phone numbers are not allowed.',
    };
  }

  // All identical digits or 8+ occurrences of the same digit
  if (/^(\d)\1{9}$/.test(digits)) {
    return {
      valid: false,
      digits,
      code: 'dummy_number',
      reason: 'Repeated identical digits are not a valid mobile number.',
    };
  }

  const freq = new Array(10).fill(0);
  for (let i = 0; i < digits.length; i += 1) {
    const d = Number(digits[i]);
    freq[d] += 1;
    if (freq[d] >= 8) {
      return {
        valid: false,
        digits,
        code: 'dummy_number',
        reason: 'Too many repeated digits in mobile number.',
      };
    }
  }

  // Repeating 2-digit or 5-digit blocks or two 5-digit uniform halves
  if (
    /^(\d\d)\1{4}$/.test(digits) ||
    /^(\d{5})\1$/.test(digits) ||
    /^(\d)\1{4}(\d)\2{4}$/.test(digits) ||
    hasSequentialRun(digits)
  ) {
    return {
      valid: false,
      digits,
      code: 'dummy_number',
      reason: 'Sequential or patterned dummy numbers are not allowed.',
    };
  }

  return {
    valid: true,
    digits,
    code: 'ok',
    reason: '',
  };
}
