import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';

let ffmpeg = null;

function escapeFFmpegText(str) {
  return str
    .replace(/\\/g, "\\\\\\\\")
    .replace(/'/g, "\u2019") // Ubah petik tunggal ke petik tipografi agar tidak merusak kutipan parameter
    .replace(/%/g, "\\%")
    .replace(/:/g, "\\:")   // Escape titik dua
    .replace(/,/g, "\\,");  // ESCAPE KOMA (Paling krusial untuk mencegah teks tumpang tindih)
}

/**
 * Initialize FFmpeg singleton.
 */
async function initFFmpeg(onLog) {
  if (ffmpeg && ffmpeg.loaded) return ffmpeg;

  ffmpeg = new FFmpeg();

  if (onLog) {
    ffmpeg.on('log', ({ message }) => {
      console.log('[FFmpeg]', message);
      onLog(message);
    });
  }

  await ffmpeg.load();
  return ffmpeg;
}

/**
 * Build the drawtext filter chain from captions.
 * Each caption becomes a drawtext filter with enable='between(t,start,end)'.
 *
 * @param {{ text: string, startTime: number, endTime: number }[]} captions
 * @returns {string}  Comma-separated drawtext filters
 */
function buildDrawtextChain(captions) {
  if (!captions || captions.length === 0) return '';

  return captions
    .map((cap) => {
      // Wajib di-escape
      const safeText = escapeFFmpegText(cap.text);
      const start = cap.start.toFixed(2);
      const end = cap.end.toFixed(2);

      return (
        `drawtext=fontfile=font.ttf` +
        `:text='${safeText}'` +
        `:fontcolor=white` +
        `:fontsize=65` +
        `:line_spacing=10` +
        `:borderw=2` +
        `:bordercolor=black` +
        `:box=1` +
        `:boxcolor=black@0.4` +
        `:boxborderw=10` +
        `:x=(w-text_w)/2` +
        `:y=(h-text_h)/2+450` +
        `:enable='between(t,${start},${end})'`
      );
    })
    .join(',');
}

/**
 * Render a vertical (9:16) video from an uploaded video file,
 * with TTS audio overlay and burn-in subtitles.
 *
 * @param {File}      videoFile   Uploaded video File object
 * @param {string}    audioUrl    Object URL of TTS audio blob
 * @param {{ id: number, text: string, startTime: number, endTime: number }[]} captions
 * @param {Function}  onProgress  0-100 percentage callback
 * @param {Function}  onLog       Status text callback
 * @returns {Promise<string>}     Object URL of the rendered .mp4
 */
export async function renderVideo(videoFile, audioUrl, captions, onProgress, onLog) {
  /* ── 1. Load FFmpeg ── */
  onLog('Loading FFmpeg core…');
  const ff = await initFFmpeg(onLog);

  const progressHandler = ({ progress }) =>
    onProgress(Math.min(100, Math.round(progress * 100)));
  ff.on('progress', progressHandler);

  try {
    /* ── 2. Load font ── */
    onLog('Loading font…');
    const fontData = await fetchFile('/fonts/Montserrat-Bold.ttf');
    await ff.writeFile('font.ttf', fontData);

    /* ── 3. Write uploaded video to VFS ── */
    onLog('Preparing video file…');
    const videoData = await fetchFile(videoFile);
    await ff.writeFile('input.mp4', videoData);

    /* ── 4. Write audio to VFS ── */
    onLog('Preparing audio…');
    const audioData = await fetchFile(audioUrl);
    await ff.writeFile('audio.mp3', audioData);

    /* ── 5. Build FFmpeg filter_complex ── */
    const W = 1080;
    const H = 1920;

    // Scale source video to 720x1280 vertical format (fit + pad with black)
    let filterComplex =
      `[0:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,` +
      `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black,` +
      `setsar=1,format=yuv420p`;

    // Append drawtext chain for subtitles
    const drawtextChain = buildDrawtextChain(captions);
    if (drawtextChain) {
      filterComplex += `,${drawtextChain}`;
    }

    filterComplex += '[outv]';

    /* ── 6. Build arguments ── */
    const args = [
      '-i', 'input.mp4',          // uploaded video
      '-i', 'audio.mp3',          // TTS audio
      '-filter_complex', filterComplex,
      '-map', '[outv]',           // use filtered video
      '-map', '1:a',              // use TTS audio (ignore original audio)
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-threads', '0',
      '-r', '60',
      '-pix_fmt', 'yuv420p',
      '-b:v', '4M',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-shortest',                // end at shortest stream
      '-y',
      'output.mp4',
    ];

    /* ── 7. Execute ── */
    onLog('Processing video…');
    console.log('[FFmpeg] exec args:', args);
    await ff.exec(args);

    /* ── 8. Read output ── */
    onLog('Finalizing…');
    const outputData = await ff.readFile('output.mp4');

    // Cleanup VFS
    const cleanup = ['input.mp4', 'audio.mp3', 'output.mp4', 'font.ttf'];
    await Promise.all(cleanup.map((f) => ff.deleteFile(f).catch(() => {})));

    const blob = new Blob([outputData.buffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);

    onLog('Video berhasil dirender!');
    return url;
  } finally {
    ff.off('progress', progressHandler);
  }
}
