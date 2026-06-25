/**
 * TTS Utility — TikTok TTS via weilnet proxy, with Google TTS fallback.
 */

const MAX_CHUNK_LENGTH = 190;

/**
 * Split text into chunks that fit Google TTS's character limit.
 */
function splitTextIntoChunks(text) {
  const trimmed = text.trim();
  if (trimmed.length <= MAX_CHUNK_LENGTH) return [trimmed];

  const chunks = [];
  const sentences = trimmed.split(/(?<=[.!?])\s+/);
  let current = '';

  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence;

    if (candidate.length <= MAX_CHUNK_LENGTH) {
      current = candidate;
    } else {
      if (current) chunks.push(current);

      if (sentence.length > MAX_CHUNK_LENGTH) {
        const words = sentence.split(/\s+/);
        let wordChunk = '';
        for (const word of words) {
          const wordCandidate = wordChunk ? `${wordChunk} ${word}` : word;
          if (wordCandidate.length <= MAX_CHUNK_LENGTH) {
            wordChunk = wordCandidate;
          } else {
            if (wordChunk) chunks.push(wordChunk);
            wordChunk = word;
          }
        }
        current = wordChunk;
      } else {
        current = sentence;
      }
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

/**
 * Fetch a single TTS audio chunk from the Google proxy.
 */
async function fetchTTSChunk(text, lang = 'id') {
  const params = new URLSearchParams({
    ie: 'UTF-8',
    tl: lang,
    client: 'tw-ob',
    q: text,
  });

  const response = await fetch(`/api/tts?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`TTS request failed: ${response.status} ${response.statusText}`);
  }

  return response.blob();
}

/**
 * Generate TTS audio from text.
 * Prioritizes TikTok Voice (id_001), falls back to Google TTS.
 *
 * @param {string} text    – The text to convert to speech
 * @param {string} [lang]  – BCP-47 language code (default: 'id' for Indonesian)
 * @returns {Promise<string>} Object URL pointing to the generated audio blob
 */
export async function generateTTSAudio(text, voiceId = 'id_001') {
  console.log(`TTS: requesting TikTok TTS via proxy...`);

  const response = await fetch('/api/tiktok', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: text,
      voice: voiceId,
    }),
  });

  if (!response.ok) {
    throw new Error(`TikTok TTS failed: ${response.status}`);
  }

  const data = await response.json();
  if (!data.data) {
    throw new Error('No audio data returned from TikTok TTS');
  }

  // Decode base64 to Blob
  const binaryStr = atob(data.data);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'audio/mpeg' });
  const url = URL.createObjectURL(blob);
  console.log(`TTS: audio blob generated via TikTok API (${(blob.size / 1024).toFixed(1)} KB)`);
  return url;
}

export function speakWithSpeechSynthesis(text, lang = 'id-ID') {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('SpeechSynthesis not supported in this browser'));
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(new Error(`SpeechSynthesis error: ${e.error}`));

    window.speechSynthesis.speak(utterance);
  });
}
