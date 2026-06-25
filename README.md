# 🚀 Affiliate Helper AI - Serverless Video Generator

Affiliate Helper AI is a powerful, fully client-side web application designed to automate the creation of vertical short-form videos (9:16, 1080p) for affiliate marketing and content creation. 

Built with a **Zero-Backend Architecture**, this tool performs heavy AI computations and video rendering entirely within the user's browser, eliminating server costs and ensuring data privacy.

## ✨ Key Features
*   **🧠 Smart Scripting:** Integrates **Google Gemini AI** to automatically generate engaging video scripts based on product keywords. (API Key is inputted via UI, ensuring zero hardcoded credentials).
*   **🗣️ Auto Voice Synthesis:** Fetches natural-sounding Voice-Overs dynamically.
*   **⚡ WebGPU Accelerated Syncing:** Utilizes **Transformers.js (Whisper V3)** running on isolated Web Workers. It accesses the local GPU (WebGPU) to transcribe audio and generate sub-second precision timestamps for subtitles locally.
*   **🎬 In-Browser Rendering:** Powered by **FFmpeg WASM**, allowing complex video rendering, strict word-wrapping (anti-overflow), and dynamic subtitle overlays directly in the browser.
*   **🎛️ Visual Timing Editor:** Provides users with a heuristic fallback and a manual editor to fine-tune subtitle timing perfectly.

## 🛠️ Tech Stack
*   **Frontend:** React.js, Vite, Tailwind CSS (or your styling framework)
*   **AI & Machine Learning:** @huggingface/transformers (Whisper V3), Google Generative AI (Gemini)
*   **Video Processing:** @ffmpeg/ffmpeg, @ffmpeg/util
*   **Architecture:** Web Workers, ES Modules (ESM), WebGPU

## 🚀 How it Works
1. Enter a product keyword and your Gemini API Key.
2. The app generates a promotional script.
3. The script is converted to a Voice-Over audio file.
4. Whisper V3 (running on your local GPU via browser) listens to the audio and maps perfect timestamps to the text.
5. FFmpeg WASM renders the final 1080p MP4 video with hardcoded, perfectly synced subtitles.
