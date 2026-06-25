/**
 * ReviewSection — Uploaded video preview + editable script textarea.
 * Appears after Gemini AI generates the script.
 *
 * Props:
 *   uploadedVideo       – File object of the uploaded video
 *   videoDuration       – number (seconds)
 *   videoScript         – generated script text
 *   onVideoScriptChange – setter for editable script
 */

import { useState, useEffect } from 'react';

/* ── Icons ── */
function FilmIcon() {
  return (
    <svg className="w-4 h-4 text-[var(--color-accent-cyan)]" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg className="w-4 h-4 text-[var(--color-accent-emerald)]" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
  );
}

export default function ReviewSection({
  uploadedVideo,
  videoDuration,
  videoScript,
  onVideoScriptChange,
}) {
  // Create / revoke preview URL for the uploaded video
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!uploadedVideo) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(uploadedVideo);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadedVideo]);

  const wordCount = videoScript.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
      {/* ── Uploaded Video Preview ── */}
      {previewUrl && (
        <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-surface-1)] p-6 sm:p-8 shadow-xl shadow-black/20">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-[var(--color-accent-cyan)]/15 flex items-center justify-center">
              <FilmIcon />
            </div>
            <h2 className="text-base font-semibold">Video Sumber</h2>
            <span className="text-xs text-white/30 ml-auto">
              {videoDuration > 0 ? `${Math.floor(videoDuration)}s` : ''}
            </span>
          </div>
          <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-black max-w-[320px] mx-auto" style={{ aspectRatio: '9/16' }}>
            <video
              src={previewUrl}
              controls
              className="w-full h-full object-contain"
              muted
            />
          </div>
        </div>
      )}

      {/* ── Video Script Editor ── */}
      <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-surface-1)] p-6 sm:p-8 shadow-xl shadow-black/20">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-accent-emerald)]/15 flex items-center justify-center">
            <PencilIcon />
          </div>
          <h2 className="text-base font-semibold">Skrip Video AI</h2>
          <span className="text-[10px] text-white/30 bg-white/5 rounded-full px-2 py-0.5 ml-auto font-medium">
            {wordCount} kata · Editable
          </span>
        </div>
        <textarea
          id="video-script-editor"
          value={videoScript}
          onChange={(e) => onVideoScriptChange(e.target.value)}
          rows={8}
          className="w-full rounded-xl border border-white/[0.08] bg-[var(--color-surface-2)] px-4 py-4 text-sm text-white leading-relaxed placeholder-white/25 outline-none resize-y transition-all duration-200 focus:border-[var(--color-accent-emerald)]/50 focus:ring-2 focus:ring-[var(--color-accent-emerald)]/15 hover:border-white/15"
          placeholder="Skrip akan muncul di sini setelah di-generate oleh AI…"
        />
        <p className="text-[11px] text-white/25 mt-2">
          Tip: Edit skrip di atas sebelum generate audio. Teks ini akan digunakan sebagai narasi dan caption pada video.
        </p>
      </div>
    </div>
  );
}
