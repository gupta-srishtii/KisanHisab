import { fetchTtsAudioBuffer } from '../server/ttsHelper.js';

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsedUrl = new URL(req.url || '/api/tts', 'http://localhost');
  const lang = String(req.query?.lang || parsedUrl.searchParams.get('lang') || 'hi');
  const text = String(req.query?.text || parsedUrl.searchParams.get('text') || '').trim();

  if (!text) {
    res.status(400).json({ error: 'Missing required "text" query parameter.' });
    return;
  }

  try {
    const audioBuffer = await fetchTtsAudioBuffer(text, lang);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.status(200).send(audioBuffer);
  } catch (err) {
    res.status(502).json({
      error: 'TTS synthesis failed upstream.',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
