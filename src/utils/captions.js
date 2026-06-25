/**
 * Caption utilities — split script text into timed captions
 * and provide escaping for FFmpeg drawtext filter.
 */

/**
 * Get audio duration (seconds) from an Object URL.
 */
export function getAudioDuration(url) {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.preload = 'metadata';

    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        resolve(audio.duration);
      } else {
        setTimeout(() => resolve(audio.duration || 5), 500);
      }
    });

    audio.addEventListener('error', () =>
      reject(new Error('Could not read audio metadata'))
    );

    audio.src = url;
  });
}

/**
 * Strict word-wrap utility.
 * Injects a newline at the space closest to the middle if length > 25.
 */
function strictWordWrap(text) {
  if (text.length <= 25) return text;
  
  const mid = Math.floor(text.length / 2);
  const spaceIdx = text.indexOf(' ', mid);
  const leftSpaceIdx = text.lastIndexOf(' ', mid);
  
  let splitIdx = -1;
  if (spaceIdx === -1 && leftSpaceIdx !== -1) splitIdx = leftSpaceIdx;
  else if (spaceIdx !== -1 && leftSpaceIdx === -1) splitIdx = spaceIdx;
  else if (spaceIdx !== -1 && leftSpaceIdx !== -1) {
    splitIdx = (spaceIdx - mid) < (mid - leftSpaceIdx) ? spaceIdx : leftSpaceIdx;
  }
  
  if (splitIdx !== -1) {
    return text.substring(0, splitIdx) + '\n' + text.substring(splitIdx + 1);
  }
  
  return text; // fallback if no space found
}

/**
 * Split videoScript text into timed caption segments based on character count proportion,
 * with smart timing (extra duration for punctuation).
 *
 * @param {string} text           Full script text
 * @param {number} totalDuration  Total audio duration in seconds
 * @returns {{ id: number, text: string, start: number, end: number }[]}
 */
export function generateCaptions(text, totalDuration) {
  const trimmed = text.trim();
  if (!trimmed || totalDuration <= 0) return [];

  // Split by punctuation: period, comma, question, exclamation, newline
  // We keep the punctuation attached to the preceding phrase to determine its extra duration
  const roughSegments = trimmed
    .split(/(?<=[.,!?\n])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const segments = [];
  for (const seg of roughSegments) {
    if (seg.length > 40) {
      const words = seg.split(/\s+/);
      let chunk = [];
      for (const word of words) {
        chunk.push(word);
        if (chunk.length >= 5) {
          segments.push(chunk.join(' '));
          chunk = [];
        }
      }
      if (chunk.length > 0) segments.push(chunk.join(' '));
    } else {
      segments.push(seg);
    }
  }

  if (segments.length === 0) return [];

  let totalChars = 0;
  let totalExtraTime = 0;

  // Calculate extra time for each segment based on trailing punctuation
  const segmentData = segments.map((seg) => {
    const chars = seg.replace(/\s/g, '').length;
    totalChars += chars;
    
    let extra = 0;
    if (seg.endsWith(',')) extra = 0.4;
    else if (seg.endsWith('.') || seg.endsWith('!') || seg.endsWith('?')) extra = 0.7;
    
    totalExtraTime += extra;
    return { seg, chars, extra };
  });

  // Ensure base duration doesn't become negative
  const usableDuration = Math.max(0, totalDuration - totalExtraTime);
  const baseTimePerChar = totalChars > 0 ? usableDuration / totalChars : 0;
  
  let currentTime = 0;
  return segmentData.map((data, i) => {
    const baseDur = data.chars * baseTimePerChar;
    const totalSegDur = baseDur + data.extra;
    
    const start = currentTime;
    const end = start + totalSegDur;
    
    currentTime = end;
    
    return {
      id: i,
      text: strictWordWrap(data.seg),
      start: parseFloat(start.toFixed(2)),
      end: parseFloat(end.toFixed(2)),
    };
  });
}

/**
 * Escape text for use inside FFmpeg drawtext filter's text='...' value.
 * Preserves literal newlines for word-wrapping, escapes single quotes and backslashes properly.
 */
export function escapeForDrawtext(text) {
  return text
    .replace(/\\/g, '\\\\')   // backslash → escaped backslash
    .replace(/'/g, "\u2019")   // curly quote replacement (safest)
    .replace(/%/g, '%%')       // drawtext expansion escape
    .replace(/\r/g, '');       // remove CR
}
