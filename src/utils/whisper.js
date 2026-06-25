/**
 * Whisper STT Utility — Client-side speech-to-text using transformers.js
 * Uses Xenova/whisper-tiny for lightweight, accurate timestamp extraction.
 *
 * Runs via Web Worker to prevent main thread blocking and bundler issues.
 * Uses "Timestamp Mapping" — Whisper provides timing, original script provides text.
 */

/**
 * Convert an audio Blob/URL to Float32Array at 16kHz mono (Whisper requirement).
 * @param {Blob} audioBlob - The audio blob to convert
 * @returns {Promise<Float32Array>}
 */
export async function convertAudioToFloat32Array(audioBlob) {
  const arrayBuffer = await audioBlob.arrayBuffer();
  const audioContext = new (window.AudioContext || window.webkitAudioContext)({
    sampleRate: 16000,
  });
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
  return audioBuffer.getChannelData(0); // mono channel
}

/**
 * Strict word-wrap: splits text into lines of max `maxChars` characters,
 * breaking only at spaces (never mid-word).
 */
function wrapText(text, maxChars = 25) {
  const words = text.split(' ');
  let result = '', line = '';
  for (let word of words) {
    if ((line + word).length > maxChars) {
      result += line.trim() + '\n';
      line = word + ' ';
    } else {
      line += word + ' ';
    }
  }
  return result + line.trim();
}

/**
 * Transcribe audio using Whisper and map timestamps onto the original script text.
 *
 * @param {string} audioUrl         Object URL of the TTS audio
 * @param {(msg: string) => void} onStatus   Status callback for UI feedback
 * @param {string} originalScript   The original videoScript text (used for mapping)
 * @returns {Promise<{ id: number, text: string, start: number, end: number }[]>}
 */
export async function transcribeWithWhisper(audioUrl, onStatus, originalScript) {
  // 1. Fetch the audio blob from the Object URL
  onStatus('Mengambil data audio…');
  const response = await fetch(audioUrl);
  const audioBlob = await response.blob();

  // 2. Convert to Float32Array 16kHz mono
  onStatus('Mengkonversi audio ke format Whisper (16kHz mono)…');
  const audioData = await convertAudioToFloat32Array(audioBlob);

  return new Promise((resolve, reject) => {
    // 3. Panggil Worker dari folder public
    const worker = new Worker('/whisper.js', { type: 'module' });

    worker.postMessage({ type: 'transcribe', audio: audioData });

    worker.onmessage = (e) => {
      if (e.data.status === 'loading') {
        onStatus('Memuat model Whisper (~40MB, hanya sekali)…');
      } else if (e.data.status === 'processing') {
        onStatus('Mendengarkan audio dengan Whisper AI…');
      } else if (e.data.status === 'done') {
        onStatus('Menyusun caption dari hasil transkripsi…');
        const whisperChunks = e.data.chunks || [];

        // Pecah naskah asli murni per kata (spasi)
        const originalWords = originalScript.trim().split(/\s+/);
        let currentWordIndex = 0;
        let previousEnd = 0;

        const finalCaptions = whisperChunks.map((wChunk, index) => {
          // 1. Hitung jumlah kata dari output Whisper
          const whisperWordCount = wChunk.text.trim().split(/\s+/).length;

          // 2. Ambil kata dari naskah asli sebanyak hitungan Whisper
          const isLastChunk = index === whisperChunks.length - 1;
          const wordsToTake = isLastChunk
            ? originalWords.slice(currentWordIndex) // Chunk terakhir mengambil semua sisa kata
            : originalWords.slice(currentWordIndex, currentWordIndex + whisperWordCount);

          currentWordIndex += whisperWordCount;
          const chunkText = wordsToTake.join(' ');

          // 3. Amankan Timestamp & cegah overlap
          let start = wChunk.timestamp[0];
          let end = wChunk.timestamp[1] || (start + 2); // Fallback jika Whisper mereturn null

          if (start < previousEnd) {
            start = previousEnd + 0.1;
          }
          if (end <= start) {
            end = start + 1;
          }
          previousEnd = end;

          return {
            id: index,
            text: wrapText(chunkText, 25), // Wajib di-wrap agar tidak bocor di 9:16
            start: parseFloat(start.toFixed(2)),
            end: parseFloat(end.toFixed(2))
          };
        }).filter(caption => caption.text.trim() !== ''); // Buang jika ada sisa chunk kosong

        worker.terminate();
        resolve(finalCaptions);
      } else if (e.data.status === 'error') {
        console.error('Whisper Worker Error:', e.data.message);
        worker.terminate();
        reject(new Error(e.data.message));
      }
    };

    worker.onerror = (err) => {
      console.error('Whisper Worker Error Event:', err);
      worker.terminate();
      reject(err);
    };
  });
}
