/**
 * CaptionEditor — visual timing editor for captions.
 *
 * Props:
 *   captions          – array of { id, text, start, end }
 *   onCaptionsChange  – setter for the captions array
 */

function SubtitleIcon() {
  return (
    <svg className="w-4 h-4 text-[var(--color-accent-rose)]" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
    </svg>
  );
}

export default function CaptionEditor({ captions, onCaptionsChange }) {
  if (!captions || captions.length === 0) return null;

  const handleChange = (idx, field, value) => {
    const updated = captions.map((c, i) => {
      if (i === idx) {
        return {
          ...c,
          [field]: field === 'start' || field === 'end' ? parseFloat(value) || 0 : value
        };
      }
      return c;
    });
    onCaptionsChange(updated);
  };

  return (
    <div className="animate-fade-in-up">
      {/* Section Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 rounded-lg bg-[var(--color-accent-rose)]/15 flex items-center justify-center">
          <SubtitleIcon />
        </div>
        <p className="text-sm font-semibold">Visual Timing Editor</p>
        <span className="text-[10px] text-white/30 bg-white/5 rounded-full px-2 py-0.5 ml-auto font-medium">
          {captions.length} baris
        </span>
      </div>

      {/* Caption List Table-like Header */}
      <div className="grid grid-cols-[auto_1fr_60px_60px] gap-3 px-3 pb-2 text-[10px] font-bold text-white/40 uppercase tracking-wider">
        <div className="w-5 text-center">#</div>
        <div>Teks Subtitle</div>
        <div className="text-center">Start</div>
        <div className="text-center">End</div>
      </div>

      {/* Caption List */}
      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
        {captions.map((caption, idx) => (
          <div
            key={caption.id}
            className="grid grid-cols-[auto_1fr_60px_60px] items-center gap-3 rounded-lg border border-white/[0.06] bg-[var(--color-surface-2)] px-3 py-2.5 transition-all duration-150 hover:border-white/10 focus-within:border-[var(--color-accent-rose)]/40 focus-within:ring-1 focus-within:ring-[var(--color-accent-rose)]/20"
          >
            {/* Index badge */}
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold text-white/40">
              {idx + 1}
            </span>

            {/* Editable text */}
            <input
              type="text"
              value={caption.text}
              onChange={(e) => handleChange(idx, 'text', e.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none placeholder-white/20 min-w-0"
              placeholder="Caption text…"
            />

            {/* Editable start time */}
            <input
              type="number"
              step="0.1"
              value={caption.start}
              onChange={(e) => handleChange(idx, 'start', e.target.value)}
              className="w-full bg-black/20 border border-white/5 rounded-md text-center text-[11px] text-white/80 py-1 outline-none focus:border-[var(--color-accent-rose)]/50"
            />

            {/* Editable end time */}
            <input
              type="number"
              step="0.1"
              value={caption.end}
              onChange={(e) => handleChange(idx, 'end', e.target.value)}
              className="w-full bg-black/20 border border-white/5 rounded-md text-center text-[11px] text-white/80 py-1 outline-none focus:border-[var(--color-accent-rose)]/50"
            />
          </div>
        ))}
      </div>

      <p className="text-[11px] text-white/20 mt-2.5">
        Tip: Edit teks dan timing (dalam detik) di atas. Jika ada teks yang menumpuk, Anda bisa mengedit atau menambahkan baris baru secara manual.
      </p>
    </div>
  );
}
