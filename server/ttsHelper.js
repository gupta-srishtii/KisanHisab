export const TTS_LANG_MAP = {
  hi: 'hi',
  hinglish: 'hi',
  en: 'en',
  pa: 'pa',
  mr: 'mr',
  gu: 'gu',
  ta: 'ta',
  te: 'te',
  bn: 'bn',
};

const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

/**
 * Resolves any supported KisanHisab app language or BCP-47 locale tag to a TTS language code.
 * @param {string | undefined} rawLang
 * @returns {string}
 */
export function resolveTtsLang(rawLang) {
  const normalized = String(rawLang || 'hi')
    .trim()
    .toLowerCase();
  if (TTS_LANG_MAP[normalized]) {
    return TTS_LANG_MAP[normalized];
  }
  const base = normalized.split(/[-_]/)[0];
  return TTS_LANG_MAP[base] || 'hi';
}

/**
 * Splits text cleanly along sentence/clause boundaries under Google TTS chunk limits.
 * @param {string} rawText
 * @param {number} maxLen
 * @returns {string[]}
 */
export function splitTtsChunks(rawText, maxLen = 170) {
  const cleaned = String(rawText || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const segments = cleaned.split(/(?<=[।.?!,])\s+/);
  const chunks = [];
  let current = '';

  for (const segment of segments) {
    if (!segment) continue;

    if (segment.length > maxLen) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      const words = segment.split(/\s+/);
      let wordBuf = '';
      for (const word of words) {
        if (word.length > maxLen) {
          if (wordBuf) {
            chunks.push(wordBuf);
            wordBuf = '';
          }
          for (let i = 0; i < word.length; i += maxLen) {
            chunks.push(word.slice(i, i + maxLen));
          }
          continue;
        }
        const nextWordBuf = wordBuf ? `${wordBuf} ${word}` : word;
        if (nextWordBuf.length > maxLen) {
          chunks.push(wordBuf);
          wordBuf = word;
        } else {
          wordBuf = nextWordBuf;
        }
      }
      if (wordBuf) chunks.push(wordBuf);
      continue;
    }

    const candidate = current ? `${current} ${segment}` : segment;
    if (candidate.length > maxLen) {
      chunks.push(current);
      current = segment;
    } else {
      current = candidate;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

/**
 * Fetches native-language MP3 audio from Google Translate TTS with browser headers.
 * Zero API keys required.
 * @param {string} text
 * @param {string | undefined} rawLang
 * @returns {Promise<Buffer>}
 */
export async function fetchTtsAudioBuffer(text, rawLang) {
  const tl = resolveTtsLang(rawLang);
  const chunks = splitTtsChunks(text, 170);
  if (chunks.length === 0) {
    throw new Error('Text parameter is required.');
  }

  const buffers = [];
  for (const chunk of chunks) {
    const targetUrl =
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob` +
      `&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunk)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(targetUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'User-Agent': BROWSER_USER_AGENT,
          Referer: 'https://translate.google.com/',
          Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
        },
      });

      if (!response.ok) {
        throw new Error(`TTS upstream responded with HTTP ${response.status}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const buf = Buffer.from(arrayBuffer);
      if (buf.length === 0) {
        throw new Error('TTS upstream returned an empty audio buffer.');
      }
      buffers.push(buf);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return Buffer.concat(buffers);
}
