/**
 * InputSection — Video upload, Product name, Gemini API Key, Generate Script.
 *
 * Props:
 *   uploadedVideo      – File | null
 *   videoDuration      – number (seconds)
 *   onVideoUpload      – (file: File) => void
 *   productName        – string
 *   onProductNameChange – (val: string) => void
 *   apiKey             – string
 *   onApiKeyChange     – (val: string) => void
 *   onGenerateScript   – () => void
 *   isGeneratingScript – boolean
 */

import { useRef } from 'react';

/* ── Icons ── */
function UploadIcon() {
  return (
    <svg className="w-8 h-8 text-[var(--color-brand-400)]" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9A2.25 2.25 0 0 0 13.5 5.25h-9A2.25 2.25 0 0 0 2.25 7.5v9A2.25 2.25 0 0 0 4.5 18.75Z" />
    </svg>
  );
}

function SparklesIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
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

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-[var(--color-accent-emerald)]" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg className="w-4 h-4 text-white/30" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z" />
    </svg>
  );
}

export default function InputSection({
  uploadedVideo,
  videoDuration,
  onVideoUpload,
  productName,
  onProductNameChange,
  apiKey,
  onApiKeyChange,
  onGenerateScript,
  isGeneratingScript,
  availableModels,
  selectedModel,
  onSelectedModelChange,
  onFetchModels,
  isFetchingModels,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onVideoUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) onVideoUpload(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const formatDuration = (secs) => {
    if (!secs || secs <= 0) return '0 detik';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return m > 0 ? `${m}m ${s}s` : `${s} detik`;
  };

  const canGenerate =
    uploadedVideo && videoDuration > 0 && productName.trim() && apiKey.trim() && !isGeneratingScript;

  return (
    <section id="input-section" className="animate-fade-in-up">
      <div className="rounded-2xl border border-white/[0.06] bg-[var(--color-surface-1)] p-6 sm:p-8 shadow-xl shadow-black/20">

        {/* ── Video Upload Zone ── */}
        <label className="block mb-6">
          <span className="text-sm font-semibold flex items-center gap-2 mb-3">
            <UploadIcon />
            Upload Video Produk
          </span>

          <div
            className={`relative rounded-xl border-2 border-dashed transition-all duration-200 cursor-pointer group ${
              uploadedVideo
                ? 'border-[var(--color-accent-emerald)]/40 bg-[var(--color-accent-emerald)]/5'
                : 'border-white/10 bg-[var(--color-surface-2)] hover:border-[var(--color-brand-400)]/40 hover:bg-[var(--color-surface-3)]'
            }`}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/mp4,video/x-m4v,video/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              {uploadedVideo ? (
                <>
                  <CheckIcon />
                  <p className="mt-2 text-sm font-medium text-[var(--color-accent-emerald)]">
                    {uploadedVideo.name}
                  </p>
                  <p className="text-xs text-white/40 mt-1">
                    {(uploadedVideo.size / 1024 / 1024).toFixed(1)} MB · Durasi: <span className="font-semibold text-white/70">{formatDuration(videoDuration)}</span>
                  </p>
                  <p className="text-[10px] text-white/25 mt-2">Klik untuk ganti file</p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-3 group-hover:bg-[var(--color-brand-500)]/10 transition">
                    <UploadIcon />
                  </div>
                  <p className="text-sm font-medium text-white/60">
                    Drag & drop atau <span className="text-[var(--color-brand-400)]">klik untuk pilih</span>
                  </p>
                  <p className="text-xs text-white/30 mt-1">MP4, MOV, atau format video lainnya</p>
                </>
              )}
            </div>
          </div>
        </label>

        {/* ── Product Name ── */}
        <div className="mb-4">
          <label htmlFor="product-name" className="block text-xs font-semibold text-white/60 mb-1.5">
            Nama Produk / Kata Kunci
          </label>
          <input
            id="product-name"
            type="text"
            value={productName}
            onChange={(e) => onProductNameChange(e.target.value)}
            placeholder="Contoh: Skincare XYZ Anti Aging"
            className="w-full rounded-xl border border-white/[0.08] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-white placeholder-white/25 outline-none transition-all duration-200 focus:border-[var(--color-brand-400)]/50 focus:ring-2 focus:ring-[var(--color-brand-400)]/15 hover:border-white/15"
          />
        </div>

        {/* ── API Key ── */}
        <div className="mb-6">
          <label htmlFor="api-key" className="block text-xs font-semibold text-white/60 mb-1.5 flex items-center gap-1.5">
            <KeyIcon />
            Gemini API Key
          </label>
          <div className="flex items-center gap-2">
            <input
              id="api-key"
              type="password"
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              placeholder="AIzaSy…"
              className="flex-1 rounded-xl border border-white/[0.08] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-white placeholder-white/25 outline-none font-mono transition-all duration-200 focus:border-[var(--color-brand-400)]/50 focus:ring-2 focus:ring-[var(--color-brand-400)]/15 hover:border-white/15"
            />
            <button
              onClick={onFetchModels}
              disabled={!apiKey.trim() || isFetchingModels}
              className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isFetchingModels ? <Spinner /> : 'Cek API Key'}
            </button>
          </div>
          <p className="text-[10px] text-white/20 mt-1.5">
            Dapatkan gratis di <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline text-[var(--color-brand-400)]/60 hover:text-[var(--color-brand-400)]">aistudio.google.com</a>
          </p>

          {/* Model Dropdown */}
          {availableModels && availableModels.length > 0 && (
            <div className="mt-4 animate-fade-in-up">
              <label htmlFor="model-select" className="block text-xs font-semibold text-white/60 mb-1.5">
                Pilih Model AI
              </label>
              <select
                id="model-select"
                value={selectedModel}
                onChange={(e) => onSelectedModelChange(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[var(--color-surface-2)] px-4 py-3 text-sm text-white outline-none transition-all duration-200 focus:border-[var(--color-brand-400)]/50 focus:ring-2 focus:ring-[var(--color-brand-400)]/15 hover:border-white/15 appearance-none"
              >
                {availableModels.map(model => (
                  <option key={model} value={model} className="bg-[var(--color-surface-1)] text-white">
                    {model}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* ── Generate Script Button ── */}
        <button
          onClick={onGenerateScript}
          disabled={!canGenerate}
          className={`glow-cta w-full group relative inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[var(--color-brand-500)] via-[var(--color-accent-cyan)] to-[var(--color-brand-500)] bg-[length:200%_100%] px-6 py-3.5 text-sm font-bold text-white shadow-xl transition-all duration-300 ${
            !canGenerate
              ? 'opacity-40 cursor-not-allowed'
              : 'hover:bg-right hover:scale-[1.01] active:scale-[0.99] cursor-pointer'
          }`}
        >
          {isGeneratingScript ? <Spinner /> : <SparklesIcon />}
          {isGeneratingScript ? 'Generating Script…' : 'Generate Script AI'}
        </button>

        {/* Target kata hint */}
        {videoDuration > 0 && (
          <p className="text-[11px] text-white/25 mt-2 text-center">
            Target: ~{Math.floor(videoDuration * 2)} kata untuk {formatDuration(videoDuration)} video
          </p>
        )}
      </div>
    </section>
  );
}
