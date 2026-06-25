import { useState, useCallback } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Header from './components/Header';
import InputSection from './components/InputSection';
import ReviewSection from './components/ReviewSection';
import ActionSection from './components/ActionSection';
import { generateTTSAudio } from './utils/tts';
import { generateCaptions, getAudioDuration } from './utils/captions';
import { transcribeWithWhisper } from './utils/whisper';
import { renderVideo } from './utils/ffmpeg';

/**
 * Main application shell — Video Upload + Gemini AI Script + TTS + FFmpeg Render.
 */

export default function App() {
  /* ── Input state ── */
  const [uploadedVideo, setUploadedVideo] = useState(null);   // File object
  const [videoDuration, setVideoDuration] = useState(0);       // seconds
  const [productName, setProductName] = useState('');
  const [apiKey, setApiKey] = useState('');

  /* ── Model state ── */
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [isFetchingModels, setIsFetchingModels] = useState(false);

  /* ── Script state ── */
  const [videoScript, setVideoScript] = useState('');
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);

  /* ── Audio state ── */
  const [audioUrl, setAudioUrl] = useState(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('id_001');

  /* ── Caption state ── */
  const [captions, setCaptions] = useState([]);

  /* ── Video render state ── */
  const [videoUrl, setVideoUrl] = useState(null);
  const [isRenderingVideo, setIsRenderingVideo] = useState(false);
  const [renderProgress, setRenderProgress] = useState('');

  /* ── Whisper status ── */
  const [whisperStatus, setWhisperStatus] = useState('');

  /* ── Handler: video file upload + duration extraction ── */
  const handleVideoUpload = useCallback((file) => {
    if (!file) return;

    // Reset downstream state
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setAudioUrl(null);
    setVideoUrl(null);
    setCaptions([]);
    setVideoScript('');

    setUploadedVideo(file);

    // Extract duration using a temporary <video> element
    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.onloadedmetadata = () => {
      setVideoDuration(tempVideo.duration);
      URL.revokeObjectURL(tempVideo.src);
    };
    tempVideo.onerror = () => {
      setVideoDuration(0);
      URL.revokeObjectURL(tempVideo.src);
    };
    tempVideo.src = URL.createObjectURL(file);
  }, [audioUrl, videoUrl]);

  /* ── Handler: fetch available models from Gemini API ── */
  const fetchAvailableModels = useCallback(async () => {
    if (!apiKey.trim()) {
      alert('⚠️ Masukkan API Key terlebih dahulu.');
      return;
    }
    setIsFetchingModels(true);
    try {
      const res = await fetch(`/api/gemini/v1beta/models?key=${apiKey}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      if (data.models && Array.isArray(data.models)) {
        // Filter models that support 'generateContent'
        const supported = data.models.filter(m =>
          m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')
        ).map(m => m.name.replace(/^models\//, '')); // Remove 'models/' prefix

        setAvailableModels(supported);
        if (supported.length > 0) {
          setSelectedModel(supported[0]);
        } else {
          alert('⚠️ Tidak ditemukan model yang mendukung text generation pada API Key ini.');
        }
      }
    } catch (err) {
      console.error('Fetch models error:', err);
      alert(`⚠️ Gagal mengambil daftar model: ${err.message}`);
    } finally {
      setIsFetchingModels(false);
    }
  }, [apiKey]);

  /* ── Handler: generate script via Gemini API ── */
  const handleGenerateScript = useCallback(async () => {
    if (!productName.trim() || !apiKey.trim() || videoDuration <= 0) return;

    setIsGeneratingScript(true);

    // Reset downstream
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setAudioUrl(null);
    setVideoUrl(null);
    setCaptions([]);

    const targetKata = Math.floor(videoDuration * 2);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const promptText = `Anda adalah afiliator. Buatkan skrip review produk untuk ${productName}. Sebutkan keunggulannya yang menarik. HARUS TEPAT SEKITAR ${targetKata} KATA. Jangan gunakan emoji, langsung teks narasi saja.`;

      if (!selectedModel) {
        alert('Silakan cek API Key dan pilih model terlebih dahulu');
        return;
      }

      const model = genAI.getGenerativeModel({ model: selectedModel });
      const result = await model.generateContent(promptText);
      const textResponse = result.response.text();

      if (!textResponse) throw new Error('Respons AI kosong.');

      setVideoScript(textResponse.trim());
      console.log('Script generated:', textResponse.trim());
    } catch (err) {
      console.error('Gemini API error:', err);
      alert(`⚠️ Gagal generate skrip: ${err.message}`);
    } finally {
      setIsGeneratingScript(false);
    }
  }, [productName, apiKey, videoDuration, audioUrl, videoUrl, selectedModel]);

  /* ── Handler: generate audio + Whisper auto-sync captions ── */
  const handleGenerateAudio = useCallback(async () => {
    if (!videoScript.trim()) return;

    setIsGeneratingAudio(true);
    setWhisperStatus('');

    if (audioUrl) URL.revokeObjectURL(audioUrl);
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setAudioUrl(null);
    setVideoUrl(null);
    setCaptions([]);

    try {
      // 1. Generate TTS audio
      setWhisperStatus('Generating audio…');
      const url = await generateTTSAudio(videoScript, selectedVoice);
      setAudioUrl(url);

      // 2. Transcribe with Whisper for precise timestamps
      try {
        const whisperCaptions = await transcribeWithWhisper(url, setWhisperStatus, videoScript);
        if (whisperCaptions && whisperCaptions.length > 0) {
          setCaptions(whisperCaptions);
          setWhisperStatus('✅ Sinkronisasi Whisper AI selesai!');
        } else {
          // Whisper returned empty — fallback to heuristic
          setWhisperStatus('⚠️ Whisper kosong, menggunakan heuristik…');
          const duration = await getAudioDuration(url);
          const autoCaptions = generateCaptions(videoScript, duration);
          setCaptions(autoCaptions);
        }
      } catch (whisperErr) {
        console.warn('Whisper failed, falling back to heuristic:', whisperErr);
        setWhisperStatus('⚠️ Whisper gagal, menggunakan heuristik…');
        const duration = await getAudioDuration(url);
        const autoCaptions = generateCaptions(videoScript, duration);
        setCaptions(autoCaptions);
      }
    } catch (err) {
      console.error('TTS generation failed:', err);
      alert('⚠️ Gagal generate audio. Pastikan koneksi internet aktif dan coba lagi.');
    } finally {
      setIsGeneratingAudio(false);
    }
  }, [videoScript, audioUrl, videoUrl, selectedVoice]);

  /* ── Handler: render video via FFmpeg ── */
  const handleRenderVideo = useCallback(async () => {
    if (!audioUrl || !uploadedVideo) return;

    setIsRenderingVideo(true);
    setRenderProgress('Initializing…');

    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);

    try {
      const outputUrl = await renderVideo(
        uploadedVideo,
        audioUrl,
        captions,
        (progress) => setRenderProgress(`Rendering: ${progress}%`),
        (logMsg) => setRenderProgress(logMsg)
      );

      setVideoUrl(outputUrl);
      setRenderProgress('');
    } catch (err) {
      console.error('Render failed:', err);
      alert('⚠️ Gagal merender video. Coba refresh halaman.');
      setRenderProgress('Error');
    } finally {
      setIsRenderingVideo(false);
    }
  }, [audioUrl, uploadedVideo, captions, videoUrl]);

  /* ── Derived flags ── */
  const scriptReady = videoScript.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* ── 1. Input Section ── */}
        <InputSection
          uploadedVideo={uploadedVideo}
          videoDuration={videoDuration}
          onVideoUpload={handleVideoUpload}
          productName={productName}
          onProductNameChange={setProductName}
          apiKey={apiKey}
          onApiKeyChange={setApiKey}
          onGenerateScript={handleGenerateScript}
          isGeneratingScript={isGeneratingScript}
          availableModels={availableModels}
          selectedModel={selectedModel}
          onSelectedModelChange={setSelectedModel}
          onFetchModels={fetchAvailableModels}
          isFetchingModels={isFetchingModels}
        />

        {/* ── 2. Review Section (script editor) ── */}
        {scriptReady && (
          <ReviewSection
            uploadedVideo={uploadedVideo}
            videoDuration={videoDuration}
            videoScript={videoScript}
            onVideoScriptChange={setVideoScript}
          />
        )}

        {/* ── 3. Action Section (audio + render) ── */}
        {scriptReady && (
          <ActionSection
            onGenerateAudio={handleGenerateAudio}
            isGeneratingAudio={isGeneratingAudio}
            audioUrl={audioUrl}
            captions={captions}
            onCaptionsChange={setCaptions}
            onRenderVideo={handleRenderVideo}
            isRenderingVideo={isRenderingVideo}
            renderProgress={renderProgress}
            videoUrl={videoUrl}
            selectedVoice={selectedVoice}
            onVoiceChange={setSelectedVoice}
            whisperStatus={whisperStatus}
          />
        )}
      </main>

      <footer className="text-center text-xs text-white/30 py-6 border-t border-white/5">
        Affiliate Helper AI · by Amadeus Sebastian · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
