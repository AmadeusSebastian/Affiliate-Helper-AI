import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers';

// Matikan local models agar fokus ke Hugging Face Hub
env.allowLocalModels = false;

let transcriber = null;

self.onmessage = async (e) => {
    if (e.data.type === 'transcribe') {
        try {
            if (!transcriber) {
                self.postMessage({ status: 'loading' });
                
                // Inisialisasi Pipeline dengan Akselerasi WebGPU
                transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {
                    device: 'webgpu' 
                });
            }
            
            self.postMessage({ status: 'processing' });
            
            // Eksekusi transkripsi
            const output = await transcriber(e.data.audio, { 
                return_timestamps: true, 
                language: 'indonesian'
            });
            
            self.postMessage({ status: 'done', chunks: output.chunks });
        } catch (error) {
            self.postMessage({ status: 'error', message: String(error) });
        }
    }
};
