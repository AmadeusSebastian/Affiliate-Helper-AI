/**
 * Bottom CTA — Generate Audio, Caption Editor, Render Video, Previews.
 *
 * Props:
 *   onGenerateAudio   – handler for audio generation
 *   isGeneratingAudio – whether TTS is generating
 *   audioUrl          – Object URL of audio
 *   captions          – array of caption objects
 *   onCaptionsChange  – setter for captions
 *   onRenderVideo     – handler for video rendering
 *   isRenderingVideo  – whether FFmpeg is rendering
 *   renderProgress    – text/percentage progress
 *   videoUrl          – Object URL of rendered video
 */

import CaptionEditor from './CaptionEditor';

/* ── Icons ── */
function FilmIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />
    </svg>
  );
}

function SpeakerIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="w-4 h-4 text-[var(--color-accent-emerald)]" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );
}

export default function ActionSection({
  onGenerateAudio,
  isGeneratingAudio,
  audioUrl,
  captions,
  onCaptionsChange,
  onRenderVideo,
  isRenderingVideo,
  renderProgress,
  videoUrl,
  selectedVoice,
  onVoiceChange,
  whisperStatus,
}) {
  return (
    <section id="action-section" className="animate-fade-in-up space-y-6" style={{ animationDelay: '0.2s' }}>

      {/* ── Audio Result + Caption Editor Card ── */}
      {audioUrl && (
        <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-surface-1)] p-6 sm:p-8 shadow-xl shadow-black/20 animate-fade-in-up space-y-6">
          {/* Audio Player */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-[var(--color-accent-cyan)]/15 flex items-center justify-center">
                <SpeakerIcon />
              </div>
              <p className="text-sm font-semibold">Hasil Audio AI</p>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--color-accent-emerald)] bg-[var(--color-accent-emerald)]/10 rounded-full px-2 py-0.5 ml-auto">
                <CheckCircleIcon />
                Ready
              </span>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[var(--color-surface-2)] p-4">
              <audio
                id="audio-player"
                controls
                src={audioUrl}
                className="w-full h-10 rounded-lg"
                style={{
                  filter: 'invert(1) hue-rotate(180deg) brightness(0.85) contrast(1.1)',
                }}
              >
                Browser Anda tidak mendukung elemen audio.
              </audio>
            </div>
          </div>

          {/* Whisper Status Indicator */}
          {whisperStatus && (
            <div className="flex items-center gap-2 rounded-lg bg-[var(--color-brand-500)]/10 border border-[var(--color-brand-500)]/20 px-4 py-2.5">
              <span className="text-xs text-[var(--color-brand-200)] font-medium">
                {whisperStatus}
              </span>
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-white/[0.06]" />

          {/* Caption Editor */}
          <CaptionEditor captions={captions} onCaptionsChange={onCaptionsChange} />
        </div>
      )}

      {/* ── Video Result Card ── */}
      {videoUrl && (
        <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-surface-1)] p-6 sm:p-8 shadow-xl shadow-black/20 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-[var(--color-brand-500)]/15 flex items-center justify-center">
              <FilmIcon />
            </div>
            <p className="text-sm font-semibold">Hasil Video Akhir</p>
            <span className="text-[10px] text-white/30 ml-1">(1080×1920 vertikal)</span>
            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--color-accent-emerald)] bg-[var(--color-accent-emerald)]/10 rounded-full px-2 py-0.5 ml-auto">
              <CheckCircleIcon />
              Ready
            </span>
          </div>

          {/* Vertical video preview */}
          <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-black max-w-[320px] mx-auto shadow-lg" style={{ aspectRatio: '9/16' }}>
            <video
              id="video-player"
              controls
              src={videoUrl}
              className="w-full h-full object-contain"
            >
              Browser Anda tidak mendukung elemen video.
            </video>
          </div>

          <div className="mt-4 flex justify-center">
            <a
              href={videoUrl}
              download="affiliate-video.mp4"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-surface-3)] border border-white/[0.08] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 hover:border-white/15"
            >
              <DownloadIcon />
              Download Video MP4
            </a>
          </div>
        </div>
      )}

      {/* ── Progress Indicator ── */}
      {isRenderingVideo && (
        <div className="rounded-2xl border border-[var(--color-brand-500)]/30 bg-[var(--color-brand-500)]/10 p-5 animate-pulse">
          <div className="flex items-center justify-center gap-3 text-sm font-medium text-[var(--color-brand-100)]">
            <Spinner />
            <span>{renderProgress || 'Loading FFmpeg…'}</span>
          </div>
        </div>
      )}

      {/* ── CTA Buttons Card ── */}
      <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-surface-1)] p-6 sm:p-8 shadow-xl shadow-black/20">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Info text */}
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm font-semibold">
              {videoUrl
                ? 'Video berhasil dirender!'
                : audioUrl
                  ? 'Langkah 2: Render Video'
                  : 'Langkah 1: Generate Audio'}
            </p>
            <p className="text-xs text-white/40 mt-1">
              {videoUrl
                ? 'Putar dan unduh video di atas. Klik Re-render untuk hasil baru.'
                : audioUrl
                  ? 'Edit caption di atas jika perlu, lalu klik Render Video.'
                  : 'Pastikan skrip sudah sesuai lalu tekan Generate Audio.'}
            </p>
          </div>

          {/* Button group */}
          <div className="flex flex-col sm:flex-row items-end gap-3 w-full sm:w-auto">
            {/* Voice Dropdown */}
            <div className="flex flex-col w-full sm:w-auto">
              <label htmlFor="voice-select" className="text-[10px] font-semibold text-white/60 mb-1 ml-1">Pilihan Suara AI</label>
              <select
                id="voice-select"
                value={selectedVoice}
                onChange={(e) => onVoiceChange(e.target.value)}
                disabled={isGeneratingAudio || isRenderingVideo}
                className="w-full sm:w-auto rounded-xl border border-white/[0.08] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-white outline-none transition-all duration-200 focus:border-[var(--color-brand-400)]/50 hover:border-white/20 appearance-none min-w-[200px]"
              >
                <option value="id_001" className="bg-[var(--color-surface-1)] text-white">Wanita Indonesia (TikTok FYP)</option>
                <option value="en_us_006" className="bg-[var(--color-surface-1)] text-white">Pria Dewasa (Global/Inggris)</option>
                <option value="en_us_001" className="bg-[var(--color-surface-1)] text-white">Wanita (Global/Inggris)</option>
                <option value="en_us_002" className="bg-[var(--color-surface-1)] text-white">Suara Lucu / Unik (Trickster)</option>
              </select>
            </div>

            {/* Generate Audio */}
            <button
              onClick={onGenerateAudio}
              disabled={isGeneratingAudio || isRenderingVideo}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all duration-200 border border-white/10 ${
                isGeneratingAudio || isRenderingVideo
                  ? 'opacity-50 cursor-not-allowed bg-[var(--color-surface-2)]'
                  : 'bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] hover:border-white/20 active:scale-95 cursor-pointer'
              }`}
            >
              {isGeneratingAudio ? <Spinner /> : <SpeakerIcon />}
              {audioUrl ? 'Re-generate Audio' : 'Generate Audio'}
            </button>

            {/* Render Video (only if audio exists) */}
            {audioUrl && (
              <button
                onClick={onRenderVideo}
                disabled={isRenderingVideo || isGeneratingAudio}
                className={`glow-cta group relative inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[var(--color-brand-500)] via-[var(--color-accent-cyan)] to-[var(--color-brand-500)] bg-[length:200%_100%] px-7 py-3 text-sm font-bold text-white shadow-xl transition-all duration-300 ${
                  isRenderingVideo || isGeneratingAudio
                    ? 'opacity-60 cursor-not-allowed'
                    : 'hover:bg-right hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
                }`}
              >
                {isRenderingVideo ? <Spinner /> : <FilmIcon />}
                {isRenderingVideo
                  ? 'Merender…'
                  : videoUrl
                    ? 'Re-render Video'
                    : 'Render Video'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
